import * as vscode from 'vscode';

export interface StatusBarConfig {
  id: string;
  text: string;
  tooltip?: string;
  command?: string;
  alignment?: vscode.StatusBarAlignment;
  priority?: number;
}

/**
 * Create and manage a StatusBarItem.
 *
 * @example
 * ```ts
 * const statusBar = createStatusBar({
 *   id: 'extensionTemplate.status',
 *   text: '$(check) Template',
 *   tooltip: 'Extension is active',
 *   alignment: vscode.StatusBarAlignment.Left,
 * });
 * statusBar.show();
 * ```
 */
export function createStatusBar(config: StatusBarConfig): vscode.StatusBarItem {
  const item = vscode.window.createStatusBarItem(
    config.id,
    config.alignment ?? vscode.StatusBarAlignment.Left,
    config.priority ?? 0,
  );

  item.text = config.text;

  if (config.tooltip) {
    item.tooltip = config.tooltip;
  }
  if (config.command) {
    item.command = config.command;
  }

  return item;
}
