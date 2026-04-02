import * as vscode from 'vscode';
import { getConfig } from './config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

let _channel: vscode.OutputChannel | undefined;

function getChannel(): vscode.OutputChannel {
  if (!_channel) {
    _channel = vscode.window.createOutputChannel('Extension Template');
  }
  return _channel;
}

function shouldLog(level: LogLevel): boolean {
  const configLevel = getConfig().logLevel;
  return LOG_PRIORITY[level] >= LOG_PRIORITY[configLevel];
}

function log(level: LogLevel, message: string, ...args: unknown[]): void {
  if (!shouldLog(level)) {
    return;
  }
  const timestamp = new Date().toISOString();
  const formatted = args.length > 0 ? `${message} ${JSON.stringify(args)}` : message;
  getChannel().appendLine(`[${timestamp}] [${level.toUpperCase()}] ${formatted}`);
}

export const logger = {
  debug: (message: string, ...args: unknown[]) => log('debug', message, ...args),
  info: (message: string, ...args: unknown[]) => log('info', message, ...args),
  warn: (message: string, ...args: unknown[]) => log('warn', message, ...args),
  error: (message: string, ...args: unknown[]) => log('error', message, ...args),
  show: () => getChannel().show(),
  dispose: () => _channel?.dispose(),
};
