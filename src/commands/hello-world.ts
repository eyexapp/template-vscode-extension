import * as vscode from 'vscode';
import { logger } from '~/lib/logger';

export function helloWorldCommand(): void {
  const message = vscode.l10n.t('Hello from Extension Template!');
  vscode.window.showInformationMessage(message);
  logger.info('Hello World command executed');
}
