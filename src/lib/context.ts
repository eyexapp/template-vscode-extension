import type * as vscode from 'vscode';

let _context: vscode.ExtensionContext | undefined;

export function setContext(context: vscode.ExtensionContext): void {
  _context = context;
}

export function getContext(): vscode.ExtensionContext {
  if (!_context) {
    throw new Error('Extension context not initialized. Call setContext() in activate().');
  }
  return _context;
}

export function getSecrets(): vscode.SecretStorage {
  return getContext().secrets;
}

export function getGlobalState(): vscode.Memento {
  return getContext().globalState;
}

export function getWorkspaceState(): vscode.Memento {
  return getContext().workspaceState;
}
