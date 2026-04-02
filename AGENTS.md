# AGENTS.md — VS Code Extension

## Project Identity

| Key | Value |
|-----|-------|
| Platform | Visual Studio Code Extension API |
| Language | TypeScript (strict mode) |
| Category | Developer Tool |
| Bundler | esbuild → single CJS file (`dist/extension.js`) |
| Testing | Vitest + vscode mock |
| Linting | typescript-eslint + Prettier |
| Git Hooks | Husky + lint-staged |
| i18n | vscode.l10n.t() + l10n/bundle.l10n.json |

---

## Architecture — Extension Lifecycle + Clean Layers

```
src/
├── extension.ts          ← ENTRY: activate() / deactivate() lifecycle
├── commands/             ← COMMANDS: Handler functions + bulk registration
│   ├── index.ts          ← Command array [{id, handler}] + registerCommands()
│   ├── hello-world.ts
│   └── open-settings.ts
├── providers/            ← PROVIDERS: VS Code API providers
│   ├── tree-view.provider.ts      ← Activity bar tree view
│   ├── webview-panel.provider.ts  ← HTML webview panel
│   └── status-bar.manager.ts      ← Status bar indicator
├── services/             ← SERVICES: Business logic + integrations
│   └── llm/
│       ├── registry.ts   ← LLM provider registry
│       └── types.ts      ← LlmProvider interface
├── lib/                  ← LIB: Shared utilities
│   ├── config.ts         ← getConfig() → reads VS Code settings
│   ├── context.ts        ← setContext() / getContext() singleton
│   └── logger.ts         ← Output channel logger
├── types/                ← TYPES: Shared TypeScript types
└── tests/                ← TESTS: Unit tests with vscode mock
    └── setup.ts          ← Auto-loads vscode mock
```

### Extension Lifecycle
```
VS Code loads dist/extension.js
  → activate(context)
       ├── setContext(context)        ← Store ExtensionContext
       ├── registerCommands(context)  ← Register all commands
       ├── TreeViewProvider           ← Activity bar tree
       ├── WebviewPanelProvider       ← Sidebar panel
       └── createStatusBar()         ← Status bar
  → deactivate()
       └── logger.dispose()
```

### Strict Layer Rules

| Layer | Can Import From | NEVER Imports |
|-------|----------------|---------------|
| `commands/` | services/, lib/, types/ | providers/ |
| `providers/` | services/, lib/, types/ | commands/ |
| `services/` | lib/, types/ | commands/, providers/ |
| `lib/` | types/, vscode API | commands/, providers/, services/ |
| `extension.ts` | everything (composition root) | — |

---

## Adding New Code — Where Things Go

### New Command
1. Create handler in `src/commands/<name>.ts`
2. Add to `commands` array in `src/commands/index.ts`
3. Add to `contributes.commands` in `package.json`
4. Add l10n strings to `l10n/bundle.l10n.json` and `package.nls.json`

### New Provider (TreeView/Webview)
1. Create in `src/providers/<name>.provider.ts`
2. Register in `src/extension.ts` `activate()`
3. Push to `context.subscriptions` for auto-disposal
4. Add to `contributes.views` in `package.json` if needed

### New Setting
1. Add to `contributes.configuration.properties` in `package.json`
2. Add l10n label in `package.nls.json`
3. Update `ExtensionConfig` interface and `getConfig()` in `src/lib/config.ts`

### Command Pattern
```typescript
// src/commands/my-command.ts
import * as vscode from 'vscode';

export function myCommand(): void {
  vscode.window.showInformationMessage(vscode.l10n.t('Done'));
}

// src/commands/index.ts
{ id: 'extensionTemplate.myCommand', handler: myCommand }
```

### TreeDataProvider Pattern
```typescript
class MyProvider implements vscode.TreeDataProvider<MyItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<MyItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void { this._onDidChangeTreeData.fire(undefined); }
  getTreeItem(element: MyItem): vscode.TreeItem { return element; }
  getChildren(): MyItem[] { return []; }
}
```

---

## Design & Architecture Principles

### CRITICAL: Always Dispose Subscriptions
```typescript
// ✅ CORRECT — pushed for auto-disposal
context.subscriptions.push(
  vscode.commands.registerCommand('id', handler)
);

// ❌ WRONG — leaked disposable, memory leak
vscode.commands.registerCommand('id', handler);
```

### l10n for ALL User-Facing Strings
```typescript
// ✅ CORRECT — translatable
vscode.window.showInformationMessage(vscode.l10n.t('Task completed'));

// ❌ WRONG — hardcoded, not translatable
vscode.window.showInformationMessage('Task completed');
```

### Secrets API for API Keys
```typescript
// ✅ CORRECT — secure storage
const key = await getSecrets().get('apiKey');

// ❌ WRONG — insecure
const key = process.env.API_KEY;
```

### VS Code Settings for Configuration
```typescript
// ✅ CORRECT — contributes.configuration
const cfg = vscode.workspace.getConfiguration('extensionTemplate');
const enabled = cfg.get<boolean>('enable', true);

// ❌ WRONG — custom config files
import config from './config.json';
```

### Webview Security — CSP Mandatory
- Always include Content-Security-Policy meta tag
- Use nonces for inline scripts
- Restrict script sources to extension URI

---

## Error Handling

### Command Error Handling
```typescript
export async function riskyCommand(): Promise<void> {
  try {
    await doSomething();
    vscode.window.showInformationMessage(vscode.l10n.t('Success'));
  } catch (error) {
    logger.error('riskyCommand failed', error);
    vscode.window.showErrorMessage(
      vscode.l10n.t('Operation failed: {0}', (error as Error).message)
    );
  }
}
```

### Provider Error Handling
- TreeDataProviders: return empty array on error, log with logger
- WebviewProviders: show error HTML in webview panel
- NEVER let unhandled rejections crash the extension host

---

## Code Quality

### Naming Conventions
| Artifact | Convention | Example |
|----------|-----------|---------|
| Command handler | kebab-case `.ts` | `hello-world.ts` |
| Provider | `kebab-case.provider.ts` | `tree-view.provider.ts` |
| Manager | `kebab-case.manager.ts` | `status-bar.manager.ts` |
| Service | kebab-case `.ts` | `registry.ts` |
| Test | `<source>.test.ts` | `hello-world.test.ts` |
| Type file | `camelCase.ts` | `extensionConfig.ts` |

### Path Alias — `~` maps to `src/`
```typescript
// ✅ Use ~ alias
import { getConfig } from '~/lib/config';

// ❌ NEVER use relative imports
import { getConfig } from '../../lib/config';
```

### Build Output
- Single `dist/extension.js` (CJS format)
- `vscode` is external (provided by Extension Host)
- Zero runtime dependencies — everything bundled

---

## Testing Strategy

| Level | What | Where | Tool |
|-------|------|-------|------|
| Unit | Commands, services, lib | `tests/unit/` | Vitest + vscode mock |
| Integration | Provider behavior | `tests/integration/` | Vitest |

### Test Pattern
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { window } from 'vscode';

describe('myCommand', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should show a message', () => {
    myCommand();
    expect(window.showInformationMessage).toHaveBeenCalledOnce();
  });
});
```

### What MUST Be Tested
- All command handlers
- All TreeDataProviders: getChildren, getTreeItem
- Service business logic
- Config reading with defaults
- Error handling paths

---

## Security & Performance

### Security
- `context.secrets` for API keys — never env vars or plaintext
- Webview CSP with nonces — prevent XSS
- `package.json` activation events — lazy loading (don't activate on startup)
- Never execute arbitrary user input as code

### Performance
- esbuild bundles to single file — fast load time
- Lazy activation — only when commands/views are used
- Dispose all subscriptions — prevent memory leaks
- Use `onDidChangeConfiguration` for live settings updates

---

## Commands

| Action | Command |
|--------|---------|
| Dev (watch) | `npm run watch` |
| Build | `npm run compile` |
| Test | `npm test` |
| Lint | `npm run lint` |
| Format | `npm run format` |
| Package VSIX | `npx vsce package` |

---

## Prohibitions — NEVER Do These

1. **NEVER** register disposables without pushing to `context.subscriptions`
2. **NEVER** hardcode user-facing strings — use `vscode.l10n.t()`
3. **NEVER** store secrets in env vars or settings — use `context.secrets`
4. **NEVER** skip CSP in webviews — always include Content-Security-Policy
5. **NEVER** use relative imports — `~` alias maps to `src/`
6. **NEVER** import `vscode` at runtime in tests — use the mock
7. **NEVER** use `console.log` — use the OutputChannel logger
8. **NEVER** activate eagerly (`*` activation event) — use specific events
9. **NEVER** bundle `vscode` module — it's external (provided by host)
10. **NEVER** use custom config files — use `contributes.configuration` in `package.json`
