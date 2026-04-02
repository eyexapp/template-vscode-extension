---
name: code-quality
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - code quality
  - naming
  - contribution point
  - package.json
  - settings
---

# Code Quality — VS Code Extension

## Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Command ID | publisher.commandName | `myExtension.helloWorld` |
| Configuration | extension.settingName | `myExtension.apiKey` |
| View ID | extension.viewName | `myExtension.explorer` |
| Class | PascalCase | `MyCompletionProvider` |
| Function | camelCase | `registerCommands()` |
| File | camelCase | `completionProvider.ts` |
| Constant | UPPER_SNAKE | `EXTENSION_ID` |

## package.json (Contribution Points)

```json
{
  "contributes": {
    "commands": [
      {
        "command": "myExtension.helloWorld",
        "title": "Hello World",
        "category": "My Extension"
      }
    ],
    "configuration": {
      "title": "My Extension",
      "properties": {
        "myExtension.apiKey": {
          "type": "string",
          "default": "",
          "description": "API key for AI provider",
          "scope": "application"
        },
        "myExtension.maxTokens": {
          "type": "number",
          "default": 1000,
          "description": "Maximum tokens per request"
        }
      }
    },
    "viewsContainers": {
      "activitybar": [
        {
          "id": "myExtension",
          "title": "My Extension",
          "icon": "resources/icon.svg"
        }
      ]
    },
    "views": {
      "myExtension": [
        {
          "id": "myExtension.explorer",
          "name": "Explorer"
        }
      ]
    },
    "menus": {
      "editor/context": [
        {
          "command": "myExtension.generateCode",
          "when": "editorHasSelection",
          "group": "myExtension"
        }
      ]
    }
  }
}
```

## Settings Access

```typescript
// src/services/configService.ts
import * as vscode from 'vscode';

export class ConfigService {
  private get config() {
    return vscode.workspace.getConfiguration('myExtension');
  }

  get apiKey(): string {
    return this.config.get<string>('apiKey', '');
  }

  get maxTokens(): number {
    return this.config.get<number>('maxTokens', 1000);
  }

  async updateApiKey(key: string): Promise<void> {
    await this.config.update('apiKey', key, vscode.ConfigurationTarget.Global);
  }
}
```

## Localization (vscode.l10n)

```typescript
import * as vscode from 'vscode';

// Use vscode.l10n.t() for user-facing strings
vscode.window.showInformationMessage(
  vscode.l10n.t('Generated {0} lines of code', lineCount)
);

vscode.window.showWarningMessage(
  vscode.l10n.t('No active editor found')
);
```

## Logging

```typescript
// src/utils/logger.ts
import * as vscode from 'vscode';

let outputChannel: vscode.OutputChannel;

export function initLogger(context: vscode.ExtensionContext): void {
  outputChannel = vscode.window.createOutputChannel('My Extension');
  context.subscriptions.push(outputChannel);
}

export function log(message: string): void {
  outputChannel.appendLine(`[${new Date().toISOString()}] ${message}`);
}

export function logError(error: unknown): void {
  const msg = error instanceof Error ? error.message : String(error);
  outputChannel.appendLine(`[ERROR] ${msg}`);
}
```

## Disposable Pattern

```typescript
// Always push disposables to context.subscriptions
context.subscriptions.push(
  vscode.commands.registerCommand('myExtension.cmd', handler),
  vscode.languages.registerCompletionItemProvider(selector, provider),
  vscode.workspace.onDidChangeConfiguration(onConfigChange),
);
```
