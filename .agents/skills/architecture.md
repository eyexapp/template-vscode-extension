---
name: architecture
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - architecture
  - vscode extension
  - extension api
  - commands
  - providers
---

# Architecture — VS Code Extension (TypeScript + Extension API)

## Project Structure

```
src/
├── extension.ts                ← activate() / deactivate()
├── commands/                   ← Command handlers
│   ├── index.ts                ← Register all commands
│   ├── helloWorld.ts
│   └── generateCode.ts
├── providers/                  ← VS Code providers
│   ├── completionProvider.ts   ← IntelliSense
│   ├── hoverProvider.ts        ← Hover info
│   ├── treeDataProvider.ts     ← Sidebar tree view
│   └── codeActionProvider.ts   ← Quick fixes
├── services/                   ← Business logic
│   ├── aiService.ts            ← AI integration
│   ├── configService.ts        ← Settings management
│   └── storageService.ts       ← ExtensionContext storage
├── views/                      ← Webview panels
│   ├── sidebarView.ts
│   └── webview/
│       ├── index.html
│       └── main.js
├── utils/
│   └── logger.ts               ← OutputChannel logging
└── types/
    └── index.ts
```

## Extension Entry Point

```typescript
// src/extension.ts
import * as vscode from 'vscode';
import { registerCommands } from './commands';
import { MyTreeDataProvider } from './providers/treeDataProvider';
import { MyCompletionProvider } from './providers/completionProvider';

export function activate(context: vscode.ExtensionContext): void {
  const output = vscode.window.createOutputChannel('My Extension');
  output.appendLine('Extension activated');

  // Register commands
  registerCommands(context);

  // Register providers
  const treeProvider = new MyTreeDataProvider();
  vscode.window.registerTreeDataProvider('myExtension.explorer', treeProvider);

  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      { scheme: 'file', language: 'typescript' },
      new MyCompletionProvider(),
      '.'
    )
  );
}

export function deactivate(): void {}
```

## Command Registration

```typescript
// src/commands/index.ts
import * as vscode from 'vscode';
import { helloWorld } from './helloWorld';
import { generateCode } from './generateCode';

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('myExtension.helloWorld', helloWorld),
    vscode.commands.registerCommand('myExtension.generateCode', generateCode),
  );
}
```

## Command Handler

```typescript
// src/commands/generateCode.ts
import * as vscode from 'vscode';
import { AIService } from '../services/aiService';

export async function generateCode(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage('No active editor');
    return;
  }

  const selection = editor.document.getText(editor.selection);
  if (!selection) {
    vscode.window.showWarningMessage('No text selected');
    return;
  }

  await vscode.window.withProgress(
    { location: vscode.ProgressLocation.Notification, title: 'Generating code...' },
    async () => {
      const result = await AIService.generate(selection);
      await editor.edit(editBuilder => {
        editBuilder.replace(editor.selection, result);
      });
    }
  );
}
```

## Tree Data Provider

```typescript
// src/providers/treeDataProvider.ts
import * as vscode from 'vscode';

class TreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly children?: TreeItem[],
  ) {
    super(label, collapsibleState);
  }
}

export class MyTreeDataProvider implements vscode.TreeDataProvider<TreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<TreeItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: TreeItem): vscode.TreeItem { return element; }

  getChildren(element?: TreeItem): TreeItem[] {
    if (!element) {
      return [new TreeItem('Item 1', vscode.TreeItemCollapsibleState.None)];
    }
    return element.children ?? [];
  }
}
```

## Rules

- `activate()` / `deactivate()` lifecycle.
- Commands, providers, services separation.
- All disposables pushed to `context.subscriptions`.
- esbuild CJS bundle for fast activation.
- `vscode.l10n` for localization.
- Webview panels for complex UI.
