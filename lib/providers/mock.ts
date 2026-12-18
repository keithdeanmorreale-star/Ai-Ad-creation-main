import type { LLMProvider } from "./types";
import type { Brief } from "../schemas";

/**
 * Mock provider — produces realistic-looking outputs without calling
 * any external API. Used as a fallback when no API keys are configured
 * so the demo runs out of the box.
 */
export function createMockProvider(label = "mock"): LLMProvider {
  return {
    name: label,
    model: "mock",
    isMock: true,
    async generateJSON<T>({
      mockHint,
      mockContext,
    }: {
      system: string;
      user: string;
      mockHint?: "copy" | "imagePrompts" | "voiceScripts" | "refine";
      mockContext?: unknown;
    }): Promise<T> {
      // small artificial delay so loading states feel real
      await new Promise((r) => setTimeout(r, 350 + Math.random() * 350));

      const brief = (mockContext as { brief?: Brief } | undefined)?.brief;
      const product = brief?.productName ?? "your product";
      const audience = brief?.targetAudience ?? "your audience";
      const angle = brief?.adAngle ?? "benefit-driven";

      switch (mockHint) {
        case "copy":
          return mockCopy(product, audience, angle) as T;
        case "imagePrompts":
          return mockImagePrompts(product, audience) as T;
        case "voiceScripts":
          return mockVoiceScripts(product, audience) as T;
        case "refine":
          return ((mockContext as { current?: unknown })?.current ?? {}) as T;
        default:
          return {} as T;
      }
    },
  };
}

function mockCopy(product: string, audience: string, angle: string) {
  const lead =
    angle === "pain-point"
      ? `Tired of the same old struggle?`
      : angle === "urgency"
      ? `Last chance — don't miss this.`
      : angle === "social-proof"
      ? `Thousands already switched.`
      : angle === "emotional-hook"
      ? `Imagine how good this could feel.`
      : angle === "curiosity"
      ? `Most people get this wrong.`
      : `Here's the easier way.`;

  return {
    headlines: [
      `${product}: built for ${audience}`,
      `${lead} Meet ${product}.`,
      `The smarter way to upgrade your day`,
      `Why ${audience} are switching to ${product}`,
    ],
    primaryText:
      `${lead} ${product} was made for ${audience} who want results without the friction. ` +
      `Skip the trial-and-error and get the outcome you actually want — fast, simple, and worth every second.`,
    hooks: [
      `Stop scrolling. This changes everything for ${audience}.`,
      `${product} did what 5 other tools couldn't.`,
      `If you're ${audience}, you need to see this.`,
      `Three seconds in and you'll get it.`,
    ],
    cta: `Try ${product} today`,
  };
}

function mockImagePrompts(product: string, audience: string) {
  return [
    {
      style: "cinematic product shot",
      prompt: `A hero product shot of ${product}, dramatic studio lighting, soft rim light, shallow depth of field, 85mm lens, glossy surface highlights, premium minimalist background, photorealistic, 4k`,
      negativePrompt: "low quality, blurry, watermark, text, logo artifacts",
    },
    {
      style: "UGC lifestyle",
      prompt: `Candid iPhone-style photo of a ${audience.toLowerCase()} casually using ${product} in a real home setting, natural window light, slight motion blur, warm tones, authentic and unposed, shot on iPhone 15`,
      negativePrompt: "studio look, overly polished, stock-photo feel",
    },
    {
      style: "brand poster",
      prompt: `Bold editorial poster of ${product}, large type space on the right third, vibrant duotone palette, geometric composition, clean sans-serif aesthetic, modern advertising design, 4:5 aspect`,
      negativePrompt: "cluttered, busy background, low contrast",
    },
  ];
}

function mockVoiceScripts(product: string, audience: string) {
  return [
    {
      variant: "energetic",
      script:
        `If you're ${audience.toLowerCase()}, listen up. [pause] ` +
        `${product} is the upgrade you didn't know you needed. ` +
        `It's fast, it's simple, and [emphasis] it just works. ` +
        `Tap the link and try it now.`,
      pacingNotes:
        "Bright, upbeat delivery. Push energy on the opening line. Land the CTA cleanly.",
    },
    {
      variant: "emotional",
      script:
        `Some days feel harder than others. [pause] ` +
        `${product} was made for those days. ` +
        `For the ${audience.toLowerCase()} who deserve a little more ease. ` +
        `[soft] Try it. You'll feel the difference.`,
      pacingNotes:
        "Warm, intimate, slightly slower pace. Soften the final two lines.",
    },
  ];
}
