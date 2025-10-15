// Minimal OpenAI-compatible client using fetch with the shape: openai.chat.completions.create(args)
export function createOpenAIClient(apiKey: string, baseURL?: string) {
  const url = baseURL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";

  return {
    chat: {
      completions: {
        create: async (args: Record<string, unknown>) => {
          const resp = await fetch(`${url}/chat/completions`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(args),
          });
          if (!resp.ok) {
            const txt = await resp.text();
            throw new Error(`LLM error: ${resp.status} ${txt}`);
          }
          return resp.json();
        },
      },
    },
  };
}
