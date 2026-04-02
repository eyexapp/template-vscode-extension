---
name: security-performance
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - security
  - performance
  - activation
  - webview
  - secrets
---

# Security & Performance — VS Code Extension

## Performance

### Fast Activation

```typescript
// Keep activate() lightweight — defer heavy work
export function activate(context: vscode.ExtensionContext): void {
  // ✅ Register commands/providers (fast)
  registerCommands(context);

  // ❌ Don't do heavy I/O or network calls in activate()
  // Use lazy initialization instead
}
```

### Activation Events

```json
{
  "activationEvents": [
    "onCommand:myExtension.helloWorld",
    "onLanguage:typescript",
    "onView:myExtension.explorer"
  ]
}
// Use specific events — avoid "*" (activates on every VS Code start)
```

### esbuild Bundle (CJS)

```bash
# Single bundled file = fast activation (no require resolution)
npx esbuild src/extension.ts --bundle --outfile=dist/extension.js --format=cjs --platform=node --external:vscode --minify
```

### Cancellation Tokens

```typescript
// Support cancellation for long-running operations
context.subscriptions.push(
  vscode.languages.registerCompletionItemProvider(selector, {
    async provideCompletionItems(document, position, token) {
      if (token.isCancellationRequested) return [];
      const results = await computeCompletions(document, position);
      if (token.isCancellationRequested) return [];
      return results;
    },
  })
);
```

### Debounce Events

```typescript
// Debounce workspace events
let debounceTimer: NodeJS.Timeout;
vscode.workspace.onDidChangeTextDocument((e) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => processChange(e), 500);
});
```

## Security

### Secret Storage

```typescript
// Use VS Code SecretStorage for sensitive data — NOT configuration
export class SecretService {
  constructor(private secrets: vscode.SecretStorage) {}

  async getApiKey(): Promise<string | undefined> {
    return this.secrets.get('myExtension.apiKey');
  }

  async setApiKey(key: string): Promise<void> {
    await this.secrets.store('myExtension.apiKey', key);
  }

  async removeApiKey(): Promise<void> {
    await this.secrets.delete('myExtension.apiKey');
  }
}

// In activate()
const secretService = new SecretService(context.secrets);
```

### Webview Security

```typescript
// src/views/sidebarView.ts
function getWebviewContent(webview: vscode.Webview, extensionUri: vscode.Uri): string {
  const nonce = getNonce();
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'dist', 'webview.js')
  );

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy"
    content="default-src 'none'; script-src 'nonce-${nonce}'; style-src ${webview.cspSource};">
</head>
<body>
  <div id="app"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
}

function getNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
}
```

### Webview Message Passing

```typescript
// Extension → Webview
panel.webview.postMessage({ type: 'update', data: results });

// Webview → Extension (validate message type)
panel.webview.onDidReceiveMessage(
  (message) => {
    switch (message.type) {
      case 'generate': handleGenerate(message.prompt); break;
      case 'save': handleSave(message.data); break;
      default: log(`Unknown message type: ${message.type}`);
    }
  },
  undefined,
  context.subscriptions
);
```

### Input Validation

```typescript
// Validate all user/webview inputs
function validatePrompt(input: unknown): string {
  if (typeof input !== 'string') throw new Error('Invalid input');
  const trimmed = input.trim();
  if (trimmed.length === 0 || trimmed.length > 10000) {
    throw new Error('Input must be 1-10000 characters');
  }
  return trimmed;
}
```
