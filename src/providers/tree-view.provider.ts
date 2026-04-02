import * as vscode from 'vscode';

export class TemplateTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState = vscode
      .TreeItemCollapsibleState.None,
  ) {
    super(label, collapsibleState);
  }
}

/**
 * Minimal TreeDataProvider skeleton.
 *
 * Register in extension.ts:
 * ```ts
 * vscode.window.registerTreeDataProvider('extensionTemplate.treeView', new TreeViewProvider());
 * ```
 */
export class TreeViewProvider implements vscode.TreeDataProvider<TemplateTreeItem> {
  private _onDidChangeTreeData = new vscode.EventEmitter<TemplateTreeItem | undefined>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: TemplateTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(_element?: TemplateTreeItem): TemplateTreeItem[] {
    // Return tree items here. Empty by default — populate with your data.
    return [new TemplateTreeItem(vscode.l10n.t('No items yet'))];
  }
}
