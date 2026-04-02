---
name: testing
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - test
  - vscode test
  - mocha
  - integration test
---

# Testing — VS Code Extension

## Unit Tests (Vitest — no VS Code API)

```typescript
// src/services/__tests__/aiService.test.ts
import { describe, it, expect, vi } from 'vitest';

// Mock vscode module
vi.mock('vscode', () => ({
  workspace: {
    getConfiguration: () => ({
      get: vi.fn().mockReturnValue('test-key'),
    }),
  },
  window: {
    showInformationMessage: vi.fn(),
    showWarningMessage: vi.fn(),
  },
}));

describe('AIService', () => {
  it('generates code from prompt', async () => {
    // Test service logic without VS Code runtime
  });
});
```

## Integration Tests (@vscode/test-electron)

```typescript
// src/test/suite/extension.test.ts
import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
  vscode.window.showInformationMessage('Starting tests');

  test('Extension should be present', () => {
    assert.ok(vscode.extensions.getExtension('publisher.my-extension'));
  });

  test('Extension should activate', async () => {
    const ext = vscode.extensions.getExtension('publisher.my-extension')!;
    await ext.activate();
    assert.strictEqual(ext.isActive, true);
  });

  test('Hello world command should execute', async () => {
    await vscode.commands.executeCommand('myExtension.helloWorld');
    // Verify side effects
  });

  test('Tree view should have items', async () => {
    const items = await vscode.commands.executeCommand<any[]>(
      'myExtension.explorer.getChildren'
    );
    assert.ok(items && items.length > 0);
  });
});
```

## Test Runner Setup

```typescript
// src/test/runTest.ts
import { runTests } from '@vscode/test-electron';
import path from 'path';

async function main() {
  const extensionDevelopmentPath = path.resolve(__dirname, '../../');
  const extensionTestsPath = path.resolve(__dirname, './suite/index');

  await runTests({
    extensionDevelopmentPath,
    extensionTestsPath,
  });
}

main().catch(console.error);
```

## Running Tests

```bash
# Unit tests (fast, no VS Code instance)
npx vitest

# Integration tests (launches VS Code)
npm run test:integration
# or
npx vscode-test
```

## package.json scripts

```json
{
  "scripts": {
    "test": "vitest run",
    "test:integration": "vscode-test",
    "test:watch": "vitest"
  }
}
```
