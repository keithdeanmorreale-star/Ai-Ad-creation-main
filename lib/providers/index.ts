import type { LLMProvider } from "./types";
import { createOpenAIProvider } from "./openai";
import { createAnthropicProvider } from "./anthropic";
import { createGeminiProvider } from "./gemini";
import { createMockProvider } from "./mock";

export type ProviderRole = "primary" | "refiner" | "imageEnhancer";

/**
 * Resolve providers by role.
 *
 * Strategy:
 *  - primary       → OpenAI if available, else mock
 *  - refiner       → Anthropic if available, else primary
 *  - imageEnhancer → Gemini if available, else primary
 *
 * This matches the requirement diagram: ChatGPT for generation,
 * Claude for refinement, Gemini for image-prompt enhancement, with
 * graceful degradation when keys are missing.
 */
export function getProvider(role: ProviderRole): LLMProvider {
  const openai = createOpenAIProvider();
  const anthropic = createAnthropicProvider();
  const gemini = createGeminiProvider();

  switch (role) {
    case "primary":
      return openai ?? createMockProvider("mock-primary");
    case "refiner":
      return anthropic ?? openai ?? createMockProvider("mock-refiner");
    case "imageEnhancer":
      return gemini ?? openai ?? createMockProvider("mock-image");
  }
}

export type ProviderHealth = {
  openai: boolean;
  anthropic: boolean;
  gemini: boolean;
  elevenlabs: boolean;
};

export function getProviderHealth(): ProviderHealth {
  return {
    openai: !!process.env.OPENAI_API_KEY,
    anthropic: !!process.env.ANTHROPIC_API_KEY,
    gemini: !!process.env.GEMINI_API_KEY,
    elevenlabs:
      !!process.env.ELEVENLABS_API_KEY && !!process.env.ELEVENLABS_VOICE_ID,
  };
}

export type { LLMProvider };
