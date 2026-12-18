import Anthropic from "@anthropic-ai/sdk";
import type { LLMProvider } from "./types";

export function createAnthropicProvider(): LLMProvider | null {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;

  const model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest";
  const client = new Anthropic({ apiKey: key });

  return {
    name: "anthropic",
    model,
    isMock: false,
    async generateJSON<T>({
      system,
      user,
    }: {
      system: string;
      user: string;
    }): Promise<T> {
      const response = await client.messages.create({
        model,
        max_tokens: 1500,
        system: system + "\n\nReturn ONLY a JSON value. Do not wrap it in prose or code fences.",
        messages: [{ role: "user", content: user }],
        temperature: 0.7,
      });

      const text = response.content
        .filter((b) => b.type === "text")
        .map((b) => (b as { text: string }).text)
        .join("\n")
        .trim();

      return parseJsonLoose<T>(text);
    },
  };
}

function parseJsonLoose<T>(raw: string): T {
  // Claude sometimes wraps JSON in code fences despite instructions
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : raw;
  return JSON.parse(candidate) as T;
}
