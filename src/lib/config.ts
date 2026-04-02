import * as vscode from 'vscode';

const SECTION = 'extensionTemplate';

interface ExtensionConfig {
  enable: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export function getConfig(): ExtensionConfig {
  const cfg = vscode.workspace.getConfiguration(SECTION);
  return {
    enable: cfg.get<boolean>('enable', true),
    logLevel: cfg.get<string>('logLevel', 'info') as ExtensionConfig['logLevel'],
  };
}

export function onConfigChange(
  callback: (e: vscode.ConfigurationChangeEvent) => void,
): vscode.Disposable {
  return vscode.workspace.onDidChangeConfiguration((e) => {
    if (e.affectsConfiguration(SECTION)) {
      callback(e);
    }
  });
}
