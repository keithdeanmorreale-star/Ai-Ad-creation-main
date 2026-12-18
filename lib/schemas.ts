import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Inputs                                                            */
/* ------------------------------------------------------------------ */

export const ToneEnum = z.enum([
  "professional",
  "casual",
  "playful",
  "aggressive",
  "emotional",
  "urgent",
]);
export type Tone = z.infer<typeof ToneEnum>;

export const PlatformEnum = z.enum([
  "tiktok",
  "facebook",
  "instagram",
  "youtube",
  "google",
  "generic",
]);
export type Platform = z.infer<typeof PlatformEnum>;

export const AdLengthEnum = z.enum(["short", "medium", "long"]);
export type AdLength = z.infer<typeof AdLengthEnum>;

export const AdAngleEnum = z.enum([
  "pain-point",
  "benefit-driven",
  "emotional-hook",
  "urgency",
  "social-proof",
  "curiosity",
]);
export type AdAngle = z.infer<typeof AdAngleEnum>;

export const BriefSchema = z.object({
  productName: z.string().min(1, "Product name is required").max(120),
  targetAudience: z.string().min(1, "Target audience is required").max(240),
  adAngle: AdAngleEnum.default("benefit-driven"),
  tone: ToneEnum.default("casual"),
  platform: PlatformEnum.default("generic"),
  adLength: AdLengthEnum.default("medium"),
  notes: z.string().max(800).optional(),
});
export type Brief = z.infer<typeof BriefSchema>;

/* ------------------------------------------------------------------ */
/*  Outputs                                                           */
/* ------------------------------------------------------------------ */

export const AdCopySchema = z.object({
  headlines: z.array(z.string().min(1)).min(3).max(6),
  primaryText: z.string().min(1),
  hooks: z.array(z.string().min(1)).min(2).max(6),
  cta: z.string().min(1),
});
export type AdCopy = z.infer<typeof AdCopySchema>;

export const ImagePromptSchema = z.object({
  style: z.string().min(1),
  prompt: z.string().min(1),
  negativePrompt: z.string().default(""),
});
export type ImagePrompt = z.infer<typeof ImagePromptSchema>;

export const ImagePromptsSchema = z
  .array(ImagePromptSchema)
  .min(2)
  .max(6);
export type ImagePrompts = z.infer<typeof ImagePromptsSchema>;

export const VoiceScriptSchema = z.object({
  variant: z.string().min(1),
  script: z.string().min(1),
  pacingNotes: z.string().default(""),
});
export type VoiceScript = z.infer<typeof VoiceScriptSchema>;

export const VoiceScriptsSchema = z
  .array(VoiceScriptSchema)
  .min(1)
  .max(4);
export type VoiceScripts = z.infer<typeof VoiceScriptsSchema>;

export const AdPackageSchema = z.object({
  copy: AdCopySchema,
  imagePrompts: ImagePromptsSchema,
  voiceScripts: VoiceScriptsSchema,
});
export type AdPackage = z.infer<typeof AdPackageSchema>;

/* ------------------------------------------------------------------ */
/*  Refine / Regenerate requests                                      */
/* ------------------------------------------------------------------ */

export const SectionEnum = z.enum(["copy", "imagePrompts", "voiceScripts"]);
export type Section = z.infer<typeof SectionEnum>;

export const RegenerateRequestSchema = z.object({
  brief: BriefSchema,
  section: SectionEnum,
  current: AdPackageSchema.partial(),
});
export type RegenerateRequest = z.infer<typeof RegenerateRequestSchema>;

export const RefineRequestSchema = z.object({
  brief: BriefSchema,
  section: SectionEnum,
  current: AdPackageSchema.partial(),
  instruction: z.string().min(1).max(400),
});
export type RefineRequest = z.infer<typeof RefineRequestSchema>;

/* ------------------------------------------------------------------ */
/*  Provider trace (for the "no black box" requirement)               */
/* ------------------------------------------------------------------ */

export const TraceEntrySchema = z.object({
  step: z.string(),
  provider: z.string(),
  model: z.string().optional(),
  durationMs: z.number().optional(),
  mocked: z.boolean().optional(),
  note: z.string().optional(),
});
export type TraceEntry = z.infer<typeof TraceEntrySchema>;

export const GenerateResponseSchema = z.object({
  package: AdPackageSchema,
  trace: z.array(TraceEntrySchema),
});
export type GenerateResponse = z.infer<typeof GenerateResponseSchema>;
