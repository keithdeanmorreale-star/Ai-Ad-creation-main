import {
  AdCopySchema,
  AdPackageSchema,
  ImagePromptsSchema,
  VoiceScriptsSchema,
  type AdCopy,
  type AdPackage,
  type Brief,
  type ImagePrompts,
  type RefineRequest,
  type Section,
  type TraceEntry,
  type VoiceScripts,
} from "./schemas";
import { getProvider, type LLMProvider } from "./providers";
import {
  COPY_SYSTEM,
  IMAGE_SYSTEM,
  REFINE_SYSTEM,
  VOICE_SYSTEM,
  copyUserPrompt,
  imageUserPrompt,
  refineUserPrompt,
  voiceUserPrompt,
} from "./prompts";
import { z } from "zod";

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

async function callWithTrace<T>(
  step: string,
  provider: LLMProvider,
  fn: () => Promise<T>,
  trace: TraceEntry[],
  note?: string,
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    trace.push({
      step,
      provider: provider.name,
      model: provider.model,
      durationMs: Date.now() - start,
      mocked: provider.isMock,
      note,
    });
    return result;
  } catch (err) {
    trace.push({
      step,
      provider: provider.name,
      model: provider.model,
      durationMs: Date.now() - start,
      mocked: provider.isMock,
      note: `ERROR: ${(err as Error).message}`,
    });
    throw err;
  }
}

async function safeParse<T>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  raw: unknown,
  fallback: () => Promise<T>,
  trace: TraceEntry[],
  step: string,
): Promise<T> {
  const parsed = schema.safeParse(raw);
  if (parsed.success) return parsed.data;

  // If a real provider returned malformed data, fall back to the mock
  // so the demo never breaks.
  trace.push({
    step: `${step} (fallback)`,
    provider: "mock",
    model: "mock",
    mocked: true,
    note: `Validation failed: ${parsed.error.issues
      .map((i) => `${i.path.join(".")}:${i.message}`)
      .join("; ")}`,
  });
  return await fallback();
}

/* ------------------------------------------------------------------ */
/*  Section generators                                                */
/* ------------------------------------------------------------------ */

export async function generateCopy(
  brief: Brief,
  trace: TraceEntry[],
): Promise<AdCopy> {
  const primary = getProvider("primary");
  const raw = await callWithTrace(
    "generate.copy",
    primary,
    () =>
      primary.generateJSON<unknown>({
        system: COPY_SYSTEM,
        user: copyUserPrompt(brief),
        mockHint: "copy",
        mockContext: { brief },
      }),
    trace,
  );

  return safeParse(
    AdCopySchema,
    raw,
    async () => {
      const mock = getProvider("primary"); // already mock if no key
      return await mock.generateJSON({
        system: COPY_SYSTEM,
        user: copyUserPrompt(brief),
        mockHint: "copy",
        mockContext: { brief },
      });
    },
    trace,
    "generate.copy",
  );
}

export async function generateImagePrompts(
  brief: Brief,
  copy: AdCopy | undefined,
  trace: TraceEntry[],
): Promise<ImagePrompts> {
  const enhancer = getProvider("imageEnhancer");
  const raw = await callWithTrace(
    "generate.imagePrompts",
    enhancer,
    () =>
      enhancer.generateJSON<unknown>({
        system: IMAGE_SYSTEM,
        user: imageUserPrompt(brief, copy),
        mockHint: "imagePrompts",
        mockContext: { brief },
      }),
    trace,
    "Image prompts are routed through the image-enhancer provider (Gemini if available).",
  );

  return safeParse(
    ImagePromptsSchema,
    raw,
    async () => {
      const fallback = getProvider("primary");
      return await fallback.generateJSON({
        system: IMAGE_SYSTEM,
        user: imageUserPrompt(brief, copy),
        mockHint: "imagePrompts",
        mockContext: { brief },
      });
    },
    trace,
    "generate.imagePrompts",
  );
}

export async function generateVoiceScripts(
  brief: Brief,
  copy: AdCopy | undefined,
  trace: TraceEntry[],
): Promise<VoiceScripts> {
  const primary = getProvider("primary");
  const raw = await callWithTrace(
    "generate.voiceScripts",
    primary,
    () =>
      primary.generateJSON<unknown>({
        system: VOICE_SYSTEM,
        user: voiceUserPrompt(brief, copy),
        mockHint: "voiceScripts",
        mockContext: { brief },
      }),
    trace,
  );

  return safeParse(
    VoiceScriptsSchema,
    raw,
    async () => {
      const fallback = getProvider("primary");
      return await fallback.generateJSON({
        system: VOICE_SYSTEM,
        user: voiceUserPrompt(brief, copy),
        mockHint: "voiceScripts",
        mockContext: { brief },
      });
    },
    trace,
    "generate.voiceScripts",
  );
}

/* ------------------------------------------------------------------ */
/*  Top-level orchestration                                           */
/* ------------------------------------------------------------------ */

/**
 * Run the full pipeline: copy first (so it can ground the prompts and
 * scripts), then image prompts and voice scripts in parallel.
 *
 * Mirrors steps 2-4 of the architecture in the requirements doc.
 */
export async function generatePackage(
  brief: Brief,
): Promise<{ pkg: AdPackage; trace: TraceEntry[] }> {
  const trace: TraceEntry[] = [];

  trace.push({
    step: "orchestrator.start",
    provider: "orchestrator",
    note: `Brief received: product="${brief.productName}" platform=${brief.platform} angle=${brief.adAngle} tone=${brief.tone} length=${brief.adLength}`,
  });

  const copy = await generateCopy(brief, trace);

  const [imagePrompts, voiceScripts] = await Promise.all([
    generateImagePrompts(brief, copy, trace),
    generateVoiceScripts(brief, copy, trace),
  ]);

  const pkg = AdPackageSchema.parse({ copy, imagePrompts, voiceScripts });

  trace.push({
    step: "orchestrator.complete",
    provider: "orchestrator",
    note: `Package assembled with ${pkg.copy.headlines.length} headlines, ${pkg.imagePrompts.length} prompts, ${pkg.voiceScripts.length} scripts.`,
  });

  return { pkg, trace };
}

/* ------------------------------------------------------------------ */
/*  Section regeneration                                              */
/* ------------------------------------------------------------------ */

export async function regenerateSection(
  brief: Brief,
  section: Section,
  current: Partial<AdPackage>,
): Promise<{ section: Section; data: unknown; trace: TraceEntry[] }> {
  const trace: TraceEntry[] = [];

  let data: unknown;
  switch (section) {
    case "copy":
      data = await generateCopy(brief, trace);
      break;
    case "imagePrompts":
      data = await generateImagePrompts(brief, current.copy, trace);
      break;
    case "voiceScripts":
      data = await generateVoiceScripts(brief, current.copy, trace);
      break;
  }

  return { section, data, trace };
}

/* ------------------------------------------------------------------ */
/*  Section refinement (free-text instruction)                        */
/* ------------------------------------------------------------------ */

export async function refineSection(
  req: RefineRequest,
): Promise<{ section: Section; data: unknown; trace: TraceEntry[] }> {
  const trace: TraceEntry[] = [];
  const refiner = getProvider("refiner");

  const sectionData =
    req.section === "copy"
      ? req.current.copy
      : req.section === "imagePrompts"
      ? req.current.imagePrompts
      : req.current.voiceScripts;

  const raw = await callWithTrace(
    `refine.${req.section}`,
    refiner,
    () =>
      refiner.generateJSON<unknown>({
        system: REFINE_SYSTEM,
        user: refineUserPrompt(
          req.section,
          sectionData,
          req.instruction,
          req.brief,
        ),
        mockHint: "refine",
        mockContext: { brief: req.brief, current: sectionData },
      }),
    trace,
    `Refining ${req.section} with instruction: "${req.instruction}"`,
  );

  // Validate against the appropriate schema; fall back to current data
  // if the model produced an invalid shape (preserves user's session).
  const schema =
    req.section === "copy"
      ? AdCopySchema
      : req.section === "imagePrompts"
      ? ImagePromptsSchema
      : VoiceScriptsSchema;

  const parsed = schema.safeParse(raw);
  if (parsed.success) {
    return { section: req.section, data: parsed.data, trace };
  }

  trace.push({
    step: `refine.${req.section} (validation failed)`,
    provider: refiner.name,
    model: refiner.model,
    note: parsed.error.issues
      .map((i) => `${i.path.join(".")}:${i.message}`)
      .join("; "),
  });

  return { section: req.section, data: sectionData, trace };
}
