import * as vscode from 'vscode';

/**
 * Minimal WebviewViewProvider skeleton.
 *
 * Register in extension.ts:
 * ```ts
 * vscode.window.registerWebviewViewProvider('extensionTemplate.webviewPanel', new WebviewPanelProvider(context.extensionUri));
 * ```
 */
export class WebviewPanelProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;

  constructor(private readonly extensionUri: vscode.Uri) {}

  resolveWebviewView(webviewView: vscode.WebviewView): void {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.extensionUri],
    };

    webviewView.webview.html = this.getHtml();

    webviewView.webview.onDidReceiveMessage((message: { type: string }) => {
      if (message.type === 'ready') {
        vscode.window.showInformationMessage(vscode.l10n.t('Webview is ready'));
      }
    });
  }

  postMessage(message: unknown): void {
    void this._view?.webview.postMessage(message);
  }

  private getHtml(): string {
    return /* html */ `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta http-equiv="Content-Security-Policy"
          content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-TEMPLATE';">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Extension Template</title>
        <style>
          body {
            padding: 12px;
            font-family: var(--vscode-font-family);
            color: var(--vscode-foreground);
          }
        </style>
      </head>
      <body>
        <h3>${vscode.l10n.t('Webview Panel')}</h3>
        <p>${vscode.l10n.t('Build your UI here.')}</p>
        <script nonce="TEMPLATE">
          const vscode = acquireVsCodeApi();
          vscode.postMessage({ type: 'ready' });
        </script>
      </body>
      </html>
    `;
  }
}
