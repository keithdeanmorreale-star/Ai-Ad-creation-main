import { GoogleGenerativeAI } from "@google/generative-ai";
import type { LLMProvider } from "./types";

export function createGeminiProvider(): LLMProvider | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const client = new GoogleGenerativeAI(key);
  const model = client.getGenerativeModel({
    model: modelName,
    generationConfig: { responseMimeType: "application/json" },
  });

  return {
    name: "gemini",
    model: modelName,
    isMock: false,
    async generateJSON<T>({
      system,
      user,
    }: {
      system: string;
      user: string;
    }): Promise<T> {
      const result = await model.generateContent({
        systemInstruction: system,
        contents: [{ role: "user", parts: [{ text: user }] }],
      });
      const text = result.response.text();
      return JSON.parse(text) as T;
    },
  };
}
