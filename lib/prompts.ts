import type { Brief, AdPackage, Section } from "./schemas";

const lengthGuidance: Record<Brief["adLength"], string> = {
  short: "Keep copy punchy: headlines under 8 words, primary text under 40 words, scripts ~10 seconds.",
  medium: "Headlines under 12 words, primary text 60-90 words, scripts ~20-25 seconds.",
  long: "Headlines under 14 words, primary text 120-160 words, scripts ~40-50 seconds.",
};

const platformGuidance: Record<Brief["platform"], string> = {
  tiktok: "Optimize for TikTok: pattern-interrupt hook in first 1.5s, native and conversational, vertical 9:16 imagery.",
  facebook: "Optimize for Facebook feed: clear value prop within 2 lines, social-proof friendly, square or 4:5 imagery.",
  instagram: "Optimize for Instagram: visually-driven, lifestyle aesthetic, scroll-stopping first frame.",
  youtube: "Optimize for YouTube: longer attention possible, build context fast, cinematic 16:9 imagery.",
  google: "Optimize for Google search/display: keyword-rich, intent-aligned, no platform slang.",
  generic: "Stay platform-neutral; produce versatile copy and 1:1 / 4:5 imagery directions.",
};

const angleGuidance: Record<Brief["adAngle"], string> = {
  "pain-point": "Lead with a sharp, specific pain the audience feels daily.",
  "benefit-driven": "Lead with the strongest tangible outcome the product delivers.",
  "emotional-hook": "Lead with feeling and identity — what owning this says about them.",
  urgency: "Create a credible reason to act now (limited time, missing out, deteriorating problem).",
  "social-proof": "Lead with proof — numbers, testimonial-style language, expert validation.",
  curiosity: "Lead with a counter-intuitive claim or open loop that demands resolution.",
};

export function buildBriefBlock(brief: Brief): string {
  return [
    `PRODUCT: ${brief.productName}`,
    `TARGET AUDIENCE: ${brief.targetAudience}`,
    `AD ANGLE: ${brief.adAngle} — ${angleGuidance[brief.adAngle]}`,
    `TONE: ${brief.tone}`,
    `PLATFORM: ${brief.platform} — ${platformGuidance[brief.platform]}`,
    `LENGTH: ${brief.adLength} — ${lengthGuidance[brief.adLength]}`,
    brief.notes ? `EXTRA NOTES: ${brief.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/* ------------------------------------------------------------------ */
/*  System prompts                                                    */
/* ------------------------------------------------------------------ */

export const COPY_SYSTEM = `You are a senior direct-response copywriter who writes high-performing paid social ads.
You always respect the brief's tone, angle, and platform.
You write copy that sounds human, not corporate. No clichés, no buzzwords.
You return STRICT JSON matching this TypeScript type and nothing else:

type AdCopy = {
  headlines: string[];   // 4 distinct headline options, each <14 words
  primaryText: string;   // single primary ad body, ready to paste
  hooks: string[];       // 4 first-line hooks engineered to stop the scroll
  cta: string;           // single short CTA, action verb first
};`;

export const IMAGE_SYSTEM = `You are a senior creative director writing prompts for image generation models (DALL·E 3, Midjourney, SDXL).
You write vivid, concrete prompts that specify subject, composition, lighting, mood, lens, and style.
You produce a varied set across realism, cinematic, lifestyle/UGC, and brand-poster styles.
You return STRICT JSON, an array of 3 prompts and nothing else:

type ImagePrompt = {
  style: string;          // e.g. "cinematic product shot", "UGC lifestyle", "studio macro"
  prompt: string;         // the full positive prompt, 30-60 words
  negativePrompt: string; // common artifacts to avoid; can be empty string
};
Return: ImagePrompt[]`;

export const VOICE_SYSTEM = `You are a senior video ad scriptwriter writing for ElevenLabs text-to-speech.
You write conversational, natural-sounding scripts with clear pacing.
You include light pacing notes (e.g. "[pause]", "[emphasis on 'now']") that ElevenLabs respects.
You produce 2 variants with distinct emotional registers (e.g. energetic vs. emotional).
You return STRICT JSON, an array of 2 scripts and nothing else:

type VoiceScript = {
  variant: string;     // e.g. "energetic", "emotional", "persuasive"
  script: string;      // the spoken script, ready to paste into ElevenLabs
  pacingNotes: string; // 1-2 sentences on delivery; can be empty string
};
Return: VoiceScript[]`;

/* ------------------------------------------------------------------ */
/*  User prompts                                                      */
/* ------------------------------------------------------------------ */

export function copyUserPrompt(brief: Brief): string {
  return `Generate a complete copy block for the following brief.

${buildBriefBlock(brief)}

Return JSON only.`;
}

export function imageUserPrompt(brief: Brief, copy?: AdPackage["copy"]): string {
  const copyContext = copy
    ? `\n\nCOPY CONTEXT (align imagery to this messaging):\nHeadlines: ${copy.headlines.join(" | ")}\nPrimary: ${copy.primaryText}\nHooks: ${copy.hooks.join(" | ")}`
    : "";

  return `Generate 3 image prompts for the following brief.${copyContext}

${buildBriefBlock(brief)}

Return JSON only — an array of 3 prompts.`;
}

export function voiceUserPrompt(brief: Brief, copy?: AdPackage["copy"]): string {
  const copyContext = copy
    ? `\n\nCOPY CONTEXT (the script should reinforce this messaging):\nHeadlines: ${copy.headlines.join(" | ")}\nPrimary: ${copy.primaryText}\nHooks: ${copy.hooks.join(" | ")}\nCTA: ${copy.cta}`
    : "";

  return `Generate 2 voice script variants for the following brief.${copyContext}

${buildBriefBlock(brief)}

Return JSON only — an array of 2 scripts.`;
}

/* ------------------------------------------------------------------ */
/*  Refinement prompts                                                */
/* ------------------------------------------------------------------ */

export const REFINE_SYSTEM = `You are an editor refining a single section of an ad package based on a precise instruction from the user.
You preserve the structure of the input section exactly (same JSON shape, same number of items unless asked).
You only change what the instruction asks for. You never invent new sections.
Return STRICT JSON in the same shape as the input. No prose.`;

export function refineUserPrompt(
  section: Section,
  current: unknown,
  instruction: string,
  brief: Brief,
): string {
  return `BRIEF:
${buildBriefBlock(brief)}

SECTION TO REFINE: ${section}

CURRENT SECTION JSON:
${JSON.stringify(current, null, 2)}

INSTRUCTION: ${instruction}

Return JSON only, in the exact same shape as the current section.`;
}
