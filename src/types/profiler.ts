import { SchemaField } from 'intext';

export interface ProfilerOptions {
  // intext configuration
  chunkTokens?: number;
  overlapTokens?: number;
  concurrency?: number;

  // LLM configuration
  model?: string;
  temperature?: number;
  maxTokens?: number;

  // Extraction behavior
  debug?: boolean;
}

export interface ExtractionResult<T = Record<string, unknown>> {
  profile: T;
  metadata: {
    chunkCount: number;
    perFieldProvenance: Record<string, { sourceChunks: number[] }>;
    rawChunkResults: Array<{ chunkId: number; parsed: Record<string, unknown> }>;
  };
}

export interface ExtractOptions {
  schema?: SchemaField;
  overrides?: Partial<ProfilerOptions>;
}
