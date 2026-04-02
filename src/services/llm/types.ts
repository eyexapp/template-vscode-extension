/** Options passed to an LLM provider for text generation. */
export interface LlmOptions {
  /** Maximum tokens in the response. */
  maxTokens?: number;
  /** Sampling temperature (0-2). */
  temperature?: number;
  /** System prompt / instruction. */
  systemPrompt?: string;
  /** Abort signal for cancellation. */
  signal?: AbortSignal;
}

/** Response from an LLM provider. */
export interface LlmResponse {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

/**
 * Abstract interface for LLM providers.
 *
 * Implement this interface to add support for any LLM backend
 * (OpenAI, Anthropic, Gemini, local models, etc.)
 */
export interface LlmProvider {
  /** Unique provider identifier. */
  readonly name: string;

  /** Generate a text completion. */
  generateText(prompt: string, options?: LlmOptions): Promise<LlmResponse>;

  /** Generate a streaming text completion (optional). */
  generateStream?(prompt: string, options?: LlmOptions): AsyncIterable<string>;
}
