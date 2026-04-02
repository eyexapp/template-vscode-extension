import { describe, it, expect, vi, beforeEach } from 'vitest';
import { window, l10n } from 'vscode';
import { helloWorldCommand } from '~/commands/hello-world';

describe('helloWorldCommand', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show an information message', () => {
    helloWorldCommand();
    expect(window.showInformationMessage).toHaveBeenCalledOnce();
  });

  it('should use l10n for the message', () => {
    helloWorldCommand();
    expect(l10n.t).toHaveBeenCalledWith('Hello from Extension Template!');
  });

  it('should pass the translated message to showInformationMessage', () => {
    vi.mocked(l10n.t).mockReturnValueOnce('Translated!');
    helloWorldCommand();
    expect(window.showInformationMessage).toHaveBeenCalledWith('Translated!');
  });
});
