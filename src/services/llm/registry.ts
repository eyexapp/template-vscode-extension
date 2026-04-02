import type { LlmProvider } from './types';

const providers = new Map<string, LlmProvider>();

/**
 * Register an LLM provider by name.
 *
 * @example
 * ```ts
 * import { registerProvider } from '~/services/llm/registry';
 *
 * registerProvider({
 *   name: 'openai',
 *   async generateText(prompt, options) {
 *     // call OpenAI API
 *     return { text: '...' };
 *   },
 * });
 * ```
 */
export function registerProvider(provider: LlmProvider): void {
  providers.set(provider.name, provider);
}

/** Get a registered provider by name. */
export function getProvider(name: string): LlmProvider | undefined {
  return providers.get(name);
}

/** List all registered provider names. */
export function listProviders(): string[] {
  return [...providers.keys()];
}

/** Remove all registered providers. */
export function clearProviders(): void {
  providers.clear();
}
