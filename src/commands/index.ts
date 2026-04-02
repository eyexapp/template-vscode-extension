import * as vscode from 'vscode';
import { helloWorldCommand } from './hello-world';

interface CommandEntry {
  id: string;
  handler: (...args: unknown[]) => void;
}

const commands: CommandEntry[] = [
  { id: 'extensionTemplate.helloWorld', handler: helloWorldCommand },
];

export function registerCommands(context: vscode.ExtensionContext): void {
  for (const { id, handler } of commands) {
    context.subscriptions.push(vscode.commands.registerCommand(id, handler));
  }
}
