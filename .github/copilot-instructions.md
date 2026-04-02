# VS Code Extension Template — AI Coding Instructions

## Architecture Overview

This is a VS Code extension built with TypeScript, bundled by esbuild into a single CJS file.
The architecture follows clean separation: entry point → commands/providers → services/lib → types.

## Extension Lifecycle

```
VS Code loads dist/extension.js
  → activate(context)
       ├── setContext(context)      — Stores ExtensionContext singleton
       ├── registerCommands(context) — Registers all command handlers
       ├── TreeViewProvider         — Activity bar tree view
       ├── WebviewPanelProvider     — HTML panel in sidebar
       └── createStatusBar()       — Status bar indicator
  → deactivate()
       └── logger.dispose()
```

## Layer Map

| Layer     | Path               | Responsibility                                       |
| --------- | ------------------ | ---------------------------------------------------- |
| Entry     | `src/extension.ts` | activate/deactivate lifecycle, wiring                |
| Commands  | `src/commands/`    | Command handlers, bulk registration                  |
| Providers | `src/providers/`   | VS Code API providers (TreeView, Webview, StatusBar) |
| Services  | `src/services/`    | Business logic, external integrations                |
| Lib       | `src/lib/`         | Shared utilities (config, context, logger)           |
| Types     | `src/types/`       | Shared TypeScript types                              |
| Tests     | `tests/`           | Unit tests with vscode mock                          |
| l10n      | `l10n/`            | Runtime localization strings                         |

## Critical Rules

### 1. Always dispose subscriptions

```ts
// ✅ CORRECT — pushed to subscriptions for auto-disposal
context.subscriptions.push(vscode.commands.registerCommand('id', handler));

// ❌ WRONG — leaked disposable
vscode.commands.registerCommand('id', handler);
```

### 2. Use l10n for all user-facing strings

```ts
// ✅ CORRECT
vscode.window.showInformationMessage(vscode.l10n.t('Task completed'));

// ❌ WRONG — not translatable
vscode.window.showInformationMessage('Task completed');
```

### 3. Use context.secrets for API keys

```ts
// ✅ CORRECT
const key = await getSecrets().get('apiKey');

// ❌ WRONG — hardcoded or env-based
const key = process.env.API_KEY;
```

### 4. Webview CSP is mandatory

Always include Content-Security-Policy meta tag in webview HTML. Use nonces for inline scripts.

### 5. Configuration via contributes.configuration

```ts
// ✅ CORRECT — reads from VS Code settings
const cfg = vscode.workspace.getConfiguration('extensionTemplate');
const enabled = cfg.get<boolean>('enable', true);

// ❌ WRONG — custom config file
import config from './config.json';
```

## Key Patterns

### Command Handler

```ts
// src/commands/my-command.ts
import * as vscode from 'vscode';

export function myCommand(): void {
  vscode.window.showInformationMessage(vscode.l10n.t('Done'));
}

// src/commands/index.ts — add to the commands array
{ id: 'extensionTemplate.myCommand', handler: myCommand }
```

### TreeDataProvider

```ts
class MyProvider implements vscode.TreeDataProvider<MyItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<MyItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: MyItem): vscode.TreeItem {
    return element;
  }

  getChildren(): MyItem[] {
    return [];
  }
}
```

### LLM Provider Registration

```ts
import { registerProvider } from '~/services/llm/registry';
import type { LlmProvider } from '~/services/llm/types';

const myProvider: LlmProvider = {
  name: 'my-llm',
  async generateText(prompt, options) {
    return { text: 'response' };
  },
};

registerProvider(myProvider);
```

### Unit Test Pattern

```ts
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

## File Naming Conventions

- Commands: `kebab-case.ts` (e.g., `hello-world.ts`)
- Providers: `kebab-case.provider.ts` or `kebab-case.manager.ts`
- Services: `kebab-case.ts` inside service folder
- Tests: `<source-name>.test.ts` mirroring src/ structure
- Types: `camelCase.ts`

## Common Tasks

### Add a new command

1. Create handler in `src/commands/<name>.ts`
2. Add to `commands` array in `src/commands/index.ts`
3. Add to `contributes.commands` in `package.json`
4. Add l10n strings to `l10n/bundle.l10n.json` and `package.nls.json`

### Add a new provider

1. Create in `src/providers/<name>.provider.ts`
2. Register in `src/extension.ts` activate()
3. Add to `contributes.views` in `package.json` if needed

### Add a new setting

1. Add to `contributes.configuration.properties` in `package.json`
2. Add l10n label in `package.nls.json`
3. Update `ExtensionConfig` interface and `getConfig()` in `src/lib/config.ts`

### Add a test

1. Create `tests/unit/<path>/<name>.test.ts`
2. Import from `~/` alias (resolves to `src/`)
3. The vscode mock is auto-loaded via `tests/setup.ts`

## Dependencies

- **Zero runtime deps** — everything bundled by esbuild
- **vscode** — provided by Extension Host (external in bundle)
- **esbuild** — bundles TS → single CJS file
- **vitest** — unit testing with vscode mock
- **typescript-eslint** — linting
- **prettier** — formatting
- **husky + lint-staged** — git hooks

## Important Notes

- Path alias `~` maps to `src/` — use `~/lib/config` not `../../lib/config`
- `package.json` `%placeholder%` strings are resolved from `package.nls.json`
- Runtime strings use `vscode.l10n.t()` with fallback from `l10n/bundle.l10n.json`
- Build output: single `dist/extension.js` (CJS format, required by VS Code)
- The extension is activated lazily — only when a registered command/view is used
