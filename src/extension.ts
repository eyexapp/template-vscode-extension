import * as vscode from 'vscode';
import { registerCommands } from './commands';
import { setContext } from './lib/context';
import { logger } from './lib/logger';
import { createStatusBar } from './providers/status-bar.manager';
import { TreeViewProvider } from './providers/tree-view.provider';
import { WebviewPanelProvider } from './providers/webview-panel.provider';

export function activate(context: vscode.ExtensionContext): void {
  setContext(context);
  logger.info('Extension activating...');

  // Commands
  registerCommands(context);

  // TreeView
  const treeViewProvider = new TreeViewProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('extensionTemplate.treeView', treeViewProvider),
  );

  // Webview Panel
  const webviewProvider = new WebviewPanelProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('extensionTemplate.webviewPanel', webviewProvider),
  );

  // Status Bar
  const statusBar = createStatusBar({
    id: 'extensionTemplate.status',
    text: '$(check) Template',
    tooltip: vscode.l10n.t('Extension is active'),
    command: 'extensionTemplate.helloWorld',
  });
  statusBar.show();
  context.subscriptions.push(statusBar);

  logger.info('Extension activated');
}

export function deactivate(): void {
  logger.dispose();
}
