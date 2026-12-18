import OpenAI from "openai";
import type { LLMProvider } from "./types";

export function createOpenAIProvider(): LLMProvider | null {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const client = new OpenAI({ apiKey: key });

  return {
    name: "openai",
    model,
    isMock: false,
    async generateJSON<T>({
      system,
      user,
    }: {
      system: string;
      user: string;
    }): Promise<T> {
      const response = await client.chat.completions.create({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
      });

      const raw = response.choices[0]?.message?.content ?? "{}";
      return parseJsonLoose<T>(raw);
    },
  };
}

/**
 * OpenAI's `json_object` mode guarantees JSON, but for arrays the model
 * has to wrap them in an object (e.g. `{ "items": [...] }`). We unwrap
 * the most common shapes so callers get the array they asked for.
 */
function parseJsonLoose<T>(raw: string): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Strip a possible code-fence wrapper before failing
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    parsed = fenced ? JSON.parse(fenced[1]) : JSON.parse(raw);
  }

  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;
    const arrayKey = Object.keys(obj).find((k) => Array.isArray(obj[k]));
    // If the object has a single array property, return that array.
    if (arrayKey && Object.keys(obj).length === 1) {
      return obj[arrayKey] as T;
    }
  }

  return parsed as T;
}
