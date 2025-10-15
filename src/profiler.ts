import { createIntext, SchemaField, OpenAICompatibleClient } from 'intext';
import { ProfilerOptions, ExtractionResult, ExtractOptions } from './types/profiler';
import defaultSchema from './schemas/language-style.json';

export class StyleProfiler {
  private intext;
  private defaultOptions: ProfilerOptions;

  constructor(client: OpenAICompatibleClient, options: ProfilerOptions = {}) {
    this.defaultOptions = {
      chunkTokens: 500,
      overlapTokens: 50,
      concurrency: 1,
      temperature: 0.1,
      ...options,
    };

    this.intext = createIntext({
      openai: client,
      clientParams: {
        model: this.defaultOptions.model ?? 'gpt-4o-mini',
        temperature: this.defaultOptions.temperature,
        max_tokens: this.defaultOptions.maxTokens,
      },
    });
  }

  async extract<T = Record<string, unknown>>(text: string, options: ExtractOptions = {}): Promise<ExtractionResult<T>> {
    const schema = options.schema || (defaultSchema as SchemaField);
    const opts = { ...this.defaultOptions, ...options.overrides };

    const result = await this.intext.extract(text, {
      schema,
      chunkTokens: opts.chunkTokens,
      overlapTokens: opts.overlapTokens,
      concurrency: opts.concurrency,
      llmCallOptions: {
        temperature: opts.temperature,
        max_tokens: opts.maxTokens,
      },
      debug: opts.debug,
    });

    return {
      profile: result.json as T,
      metadata: result.metadata,
    };
  }

  getDefaultSchema(): SchemaField {
    return { ...defaultSchema } as SchemaField;
  }
}
