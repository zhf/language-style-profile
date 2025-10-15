import { readFileSync } from 'fs';
import { join } from 'path';
import { StyleProfiler, createOpenAIClient } from '../src';

// Custom simple schema for extracting key information from text
const customSchema = {
  type: "object",
  properties: {
    mainTopic: {
      type: "string",
      description: "The primary topic or subject of the text"
    },
    sentiment: {
      type: "string",
      description: "Overall sentiment expressed in the text",
      enum: ["very_negative", "negative", "neutral", "positive", "very_positive"]
    },
    urgency: {
      type: "string",
      description: "The level of urgency or call-to-action conveyed",
      enum: ["low", "moderate", "high", "critical"]
    },
    tone: {
      type: "string",
      description: "The overall tone of the writing",
      enum: ["academic", "conversational", "persuasive", "informative", "emotional"]
    },
    keyMessages: {
      type: "array",
      description: "List of 2-4 key messages or main points",
      items: { type: "string" }
    }
  }
};

interface CustomProfile {
  mainTopic: string;
  sentiment: "very_negative" | "negative" | "neutral" | "positive" | "very_positive";
  urgency: "low" | "moderate" | "high" | "critical";
  tone: "academic" | "conversational" | "persuasive" | "informative" | "emotional";
  keyMessages: string[];
}

async function main() {
  // Check for API key
  if (!process.env.OPENAI_API_KEY) {
    console.error('Error: OPENAI_API_KEY environment variable is required');
    console.error('Set it with: export OPENAI_API_KEY=your-api-key-here');
    process.exit(1);
  }

  // Read sample text
  const textPath = join(__dirname, 'sample.txt');
  const text = readFileSync(textPath, 'utf-8');

  console.log('📄 Sample text loaded from:', textPath);
  console.log('📏 Text length:', text.length, 'characters');

  // Show API configuration
  if (process.env.OPENAI_BASE_URL) {
    console.log('🌐 Using custom base URL:', process.env.OPENAI_BASE_URL);
  }

  console.log('\n🔍 Extracting profile with custom schema...\n');

  // Create profiler with OpenAI client (reads OPENAI_BASE_URL if set)
  const openai = createOpenAIClient(process.env.OPENAI_API_KEY);
  const profiler = new StyleProfiler(openai, {
    model: 'gpt-4o-mini',
    temperature: 0.1,
    chunkTokens: 500,
    overlapTokens: 50,
    concurrency: 2,
    debug: false
  });

  // Extract with custom schema
  const result = await profiler.extract<CustomProfile>(text, {
    schema: customSchema
  });

  // Display results
  console.log('✅ Extraction complete!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 EXTRACTED PROFILE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('Main Topic:', result.profile.mainTopic);
  console.log('Sentiment:', result.profile.sentiment);
  console.log('Urgency:', result.profile.urgency);
  console.log('Tone:', result.profile.tone);
  console.log('\nKey Messages:');
  result.profile.keyMessages.forEach((msg, i) => {
    console.log(`  ${i + 1}. ${msg}`);
  });

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📈 METADATA');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('Chunks processed:', result.metadata.chunkCount);
  console.log('\nProvenance (which chunks influenced each field):');
  Object.entries(result.metadata.perFieldProvenance).forEach(([field, info]) => {
    console.log(`  ${field}: chunks [${info.sourceChunks.join(', ')}]`);
  });

  console.log('\n✨ Done!\n');
}

main().catch(console.error);
