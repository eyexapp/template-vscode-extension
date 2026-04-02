# VS Code Extension Template

A production-ready VS Code extension template with clean architecture, provider-agnostic LLM integration, full testing infrastructure, and localization support.

## Tech Stack

| Category        | Technology                               |
| --------------- | ---------------------------------------- |
| Language        | TypeScript 5.7, ESM source               |
| Runtime         | VS Code Extension Host                   |
| Bundler         | esbuild (CJS output)                     |
| Testing         | Vitest (unit) with vscode mock           |
| Linting         | ESLint 9 flat config + typescript-eslint |
| Formatting      | Prettier                                 |
| Git Hooks       | Husky + lint-staged                      |
| Localization    | VS Code l10n API                         |
| Package Manager | npm                                      |

## Features

- **Command** — Hello World command with l10n support
- **TreeView** — TreeDataProvider skeleton in activity bar
- **Webview Panel** — WebviewViewProvider with CSP-compliant HTML
- **Status Bar** — Status bar item with lifecycle management
- **Configuration** — Type-safe extension settings via `contributes.configuration`
- **LLM Interface** — Provider-agnostic LLM abstraction (implement any backend)
- **Logger** — OutputChannel-based structured logging with configurable levels
- **Context Holder** — Singleton `ExtensionContext` access from anywhere

## Project Structure

```
src/
├── extension.ts              # Entry point — activate/deactivate
├── commands/
│   ├── index.ts              # Command registry
│   └── hello-world.ts        # Example command handler
├── providers/
│   ├── tree-view.provider.ts # TreeDataProvider skeleton
│   ├── webview-panel.provider.ts # WebviewViewProvider skeleton
│   └── status-bar.manager.ts # StatusBar item manager
├── services/
│   └── llm/
│       ├── types.ts          # LlmProvider interface
│       └── registry.ts       # Provider registry
├── lib/
│   ├── config.ts             # Type-safe extension config
│   ├── context.ts            # ExtensionContext singleton
│   └── logger.ts             # OutputChannel logger
└── types/
    └── index.ts              # Shared types
tests/
├── mocks/
│   └── vscode.ts             # VS Code namespace mock
├── setup.ts                  # Vitest setup
└── unit/
    └── commands/
        └── hello-world.test.ts
l10n/
├── bundle.l10n.json          # English strings
└── bundle.l10n.tr.json       # Turkish strings
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development (watch mode)
npm run dev

# Press F5 in VS Code to launch Extension Development Host
```

## Architecture

```
Extension Host loads dist/extension.js (CJS bundle)
  └── activate()
       ├── setContext()          — Store ExtensionContext singleton
       ├── registerCommands()   — Register all commands from commands/
       ├── TreeViewProvider     — Register tree data provider
       ├── WebviewPanelProvider — Register webview view provider
       └── StatusBar            — Create and show status bar item
```

### Layer Responsibilities

| Layer     | Path               | Role                                                 |
| --------- | ------------------ | ---------------------------------------------------- |
| Entry     | `src/extension.ts` | Lifecycle (activate/deactivate), wire everything     |
| Commands  | `src/commands/`    | Command handlers, registered via commands/index.ts   |
| Providers | `src/providers/`   | VS Code API providers (TreeView, Webview, StatusBar) |
| Services  | `src/services/`    | Business logic, external integrations (LLM, APIs)    |
| Lib       | `src/lib/`         | Shared utilities (config, context, logger)           |
| Types     | `src/types/`       | Shared TypeScript type definitions                   |

## Common Tasks

### Add a New Command

1. Create `src/commands/my-command.ts`:

```ts
import * as vscode from 'vscode';

export function myCommand(): void {
  vscode.window.showInformationMessage(vscode.l10n.t('My command executed'));
}
```

2. Register in `src/commands/index.ts`:

```ts
const commands: CommandEntry[] = [{ id: 'extensionTemplate.myCommand', handler: myCommand }];
```

3. Add to `package.json` contributes.commands.

### Add an LLM Provider

```ts
import { registerProvider } from '~/services/llm/registry';

registerProvider({
  name: 'my-provider',
  async generateText(prompt, options) {
    const response = await fetch('https://api.example.com/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, ...options }),
    });
    const data = await response.json();
    return { text: data.text };
  },
});
```

### Add a Localization Key

1. Add the English string to `l10n/bundle.l10n.json`
2. Add translation to `l10n/bundle.l10n.tr.json`
3. Use in code: `vscode.l10n.t('My new string')`
4. For `package.json` strings, add to `package.nls.json` and `package.nls.tr.json`

### Store a Secret (API Key)

```ts
import { getSecrets } from '~/lib/context';

// Store
await getSecrets().store('apiKey', 'sk-...');

// Read
const key = await getSecrets().get('apiKey');
```

## Scripts

| Script                 | Description                 |
| ---------------------- | --------------------------- |
| `npm run dev`          | Watch mode (esbuild + tsc)  |
| `npm run compile`      | Type-check + lint + build   |
| `npm run package`      | Production build (minified) |
| `npm run check-types`  | TypeScript type checking    |
| `npm run lint`         | ESLint check                |
| `npm run lint:fix`     | ESLint auto-fix             |
| `npm run format`       | Prettier format all files   |
| `npm run format:check` | Prettier check formatting   |
| `npm test`             | Run unit tests              |
| `npm run test:watch`   | Run tests in watch mode     |
| `npm run vsce:package` | Package as .vsix            |

## Packaging

```bash
# Build and package
npm run package
npm run vsce:package

# The .vsix file can be installed via:
# code --install-extension vscode-extension-template-0.1.0.vsix
```

## Testing

Tests use Vitest with a mock of the `vscode` namespace. The mock is at `tests/mocks/vscode.ts` and provides the minimum surface needed for unit testing.

```bash
npm test           # Run once
npm run test:watch # Watch mode
```

To add a test, create a `.test.ts` file under `tests/unit/` mirroring the `src/` structure.

## VS Code Extension Key Rules

- **Activation**: Extensions are lazy-loaded. Use `activationEvents` in `package.json` to control when `activate()` is called.
- **Disposables**: Always push disposables to `context.subscriptions` to avoid memory leaks.
- **Bundling**: esbuild bundles all code into a single `dist/extension.js`. External: only `vscode`.
- **Secrets**: Never hardcode API keys. Use `context.secrets` (VS Code SecretStorage API).
- **l10n**: All user-facing strings must use `vscode.l10n.t()`. Package.json strings use `%placeholder%` with `package.nls.json`.
- **Webview CSP**: Always set a Content-Security-Policy in webview HTML.
