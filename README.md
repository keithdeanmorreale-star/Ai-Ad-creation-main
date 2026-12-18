# AI Ad Creation Platform

> One brief in. A complete ad package out — copy, image prompts, and voice scripts generated, structured, and editable in a single dashboard.

This is a unified AI workflow that eliminates tool-switching for ad
creation. A single brief (product, audience, angle) is processed by an
orchestration layer that routes tasks to best-in-class AI tools and
returns:

- **Ad copy** — 4 headlines, primary text, 4 hooks, and a CTA
- **Image prompts** — 3 model-ready prompts in varied styles
  (cinematic / UGC / brand poster) for DALL·E, Midjourney, or SD
- **Voice scripts** — 2 ElevenLabs-ready variants (energetic and emotional)
  with pacing notes

Every output is **editable inline**, can be **regenerated per-section**
(without losing the rest of the package), and accepts **free-text refine
instructions** like _"make this more aggressive"_ or _"shorten by 30%"_.

---

## Quick start

The app runs out of the box with **mock providers** so you can demo the
full workflow before signing up for any AI service.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and submit a brief. You'll get a complete ad
package in under a second using the built-in mock providers.

### Wiring real AI providers

Copy `.env.example` to `.env.local` and fill in any keys you have:

| Variable                | Used for                                  | Required? |
| ----------------------- | ----------------------------------------- | --------- |
| `OPENAI_API_KEY`        | Copy, prompts, voice scripts (primary)    | Optional  |
| `ANTHROPIC_API_KEY`     | Refinement / structuring layer (Claude)   | Optional  |
| `GEMINI_API_KEY`        | Image-prompt enhancement                  | Optional  |
| `ELEVENLABS_API_KEY`    | Voice synthesis (text → MP3)              | Optional  |
| `ELEVENLABS_VOICE_ID`   | Default voice for synthesis               | Optional  |

Provider selection is graceful: each role falls back to the next-best
option, and finally to a mock so the UI never breaks.

| Role               | First choice  | Fallback  | Last resort |
| ------------------ | ------------- | --------- | ----------- |
| Primary generation | OpenAI        | —         | Mock        |
| Refinement         | Anthropic     | OpenAI    | Mock        |
| Image enhancement  | Gemini        | OpenAI    | Mock        |

The header in the dashboard shows which providers are live (green) vs.
mocked (grey).

---

## Architecture

```
                ┌──────────────────────────────────────┐
                │             Dashboard UI             │
                │   InputForm + 3 editable panels      │
                └──────────────────┬───────────────────┘
                                   │ JSON
                ┌──────────────────▼───────────────────┐
                │        Next.js API routes            │
                │  /api/generate · /api/regenerate     │
                │            /api/refine               │
                └──────────────────┬───────────────────┘
                                   │
                ┌──────────────────▼───────────────────┐
                │           Orchestrator               │
                │   - validates brief (Zod)            │
                │   - routes tasks to providers        │
                │   - parallelises prompts + scripts   │
                │   - validates outputs (Zod)          │
                │   - emits a transparent trace        │
                └──────────────────┬───────────────────┘
                                   │
                ┌──────────────────▼───────────────────┐
                │      Provider abstraction            │
                │   OpenAI · Anthropic · Gemini · Mock │
                │        ElevenLabs (voice MP3)        │
                └──────────────────────────────────────┘
```

This maps directly to the requirements doc:

- **Step 1: Input processing** → `BriefSchema` validates and structures inputs.
- **Step 2: Creative generation** → `generatePackage()` runs copy first, then
  prompts and scripts in parallel (grounded in the copy).
- **Step 3: Enhancement layer** → image prompts route through the
  Gemini-backed `imageEnhancer` role; refinement requests route through the
  Claude-backed `refiner` role.
- **Step 4: Output packaging** → a single typed `AdPackage` object plus a
  transparent `trace[]` so users can see exactly which model did what.
- **Step 5 (optional): Execution** → `lib/providers/elevenlabs.ts` exposes
  `synthesizeVoice()` for MP3 generation. Hook a button up when ready.

---

## Folder structure

```
automation/
├── app/
│   ├── api/
│   │   ├── generate/route.ts       Full pipeline
│   │   ├── regenerate/route.ts     Per-section regeneration
│   │   ├── refine/route.ts         Free-text refinement
│   │   └── health/route.ts         Provider status
│   ├── globals.css                 Tailwind + design tokens
│   ├── layout.tsx
│   └── page.tsx                    Dashboard
├── components/
│   ├── InputForm.tsx               Brief form + auto/hybrid toggle
│   ├── CopyPanel.tsx               Editable copy panel
│   ├── PromptsPanel.tsx            Editable image prompts panel
│   ├── ScriptPanel.tsx             Editable voice scripts panel
│   ├── PanelShell.tsx              Shared panel chrome (regen + refine)
│   ├── TracePanel.tsx              Transparent orchestration log
│   ├── ProviderBadge.tsx           Live/mock status pills
│   ├── CopyButton.tsx              Clipboard helper
│   └── Icon.tsx                    Centralised lucide icons
├── lib/
│   ├── orchestrator.ts             The "central brain"
│   ├── prompts.ts                  Centralised system + user prompts
│   ├── schemas.ts                  Zod schemas (single source of truth)
│   └── providers/
│       ├── index.ts                Role-based provider resolver
│       ├── types.ts                LLMProvider interface
│       ├── openai.ts
│       ├── anthropic.ts
│       ├── gemini.ts
│       ├── elevenlabs.ts           Voice synthesis (separate from LLMs)
│       └── mock.ts                 No-key fallback
├── .env.example
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## API reference

### `POST /api/generate`

Run the full pipeline.

```jsonc
// Request
{
  "productName": "Smart Water Bottle",
  "targetAudience": "Fitness enthusiasts aged 25-40",
  "adAngle": "benefit-driven",
  "tone": "casual",
  "platform": "tiktok",
  "adLength": "medium",
  "notes": "Avoid medical claims"
}

// Response
{
  "package": {
    "copy":          { "headlines": [...], "primaryText": "...", "hooks": [...], "cta": "..." },
    "imagePrompts":  [{ "style": "...", "prompt": "...", "negativePrompt": "..." }, ...],
    "voiceScripts":  [{ "variant": "...", "script": "...", "pacingNotes": "..." }, ...]
  },
  "trace": [
    { "step": "orchestrator.start", "provider": "orchestrator", "note": "..." },
    { "step": "generate.copy",      "provider": "openai", "model": "gpt-4o-mini", "durationMs": 1234 },
    ...
  ]
}
```

### `POST /api/regenerate`

Re-run a single section without losing the rest of the package.

```jsonc
{
  "brief": { /* same shape as /generate */ },
  "section": "copy" | "imagePrompts" | "voiceScripts",
  "current": { /* current package, used for context */ }
}
```

### `POST /api/refine`

Free-text refinement of a single section. Examples that work well:

- `"Make headlines more aggressive"`
- `"Shorten primary text by 30%"`
- `"Lean into curiosity instead of urgency"`
- `"More cinematic and less UGC"`
- `"Voice scripts should sound calmer and more reassuring"`

```jsonc
{
  "brief": { /* same as above */ },
  "section": "copy" | "imagePrompts" | "voiceScripts",
  "current": { /* current package */ },
  "instruction": "Make headlines more aggressive"
}
```

### `GET /api/health`

Returns which providers have keys configured (used by the UI badge).

---

## Extending

Adding a new AI provider takes ~30 lines:

1. Create `lib/providers/yourProvider.ts` exporting a factory that returns
   an `LLMProvider` (or `null` if no key).
2. Wire it into `lib/providers/index.ts` for the role you want it to
   serve (`primary`, `refiner`, or `imageEnhancer`).

Adding a new output section takes ~50 lines:

1. Add a Zod schema in `lib/schemas.ts` and extend `AdPackageSchema`.
2. Add a system prompt + user prompt builder in `lib/prompts.ts`.
3. Add a generator function in `lib/orchestrator.ts` and wire it into
   `generatePackage()` and `regenerateSection()`.
4. Add a panel component and drop it into `app/page.tsx`.

The schemas, prompts, providers, and panels are all decoupled by design.

---

## Success criteria checklist

| Requirement                                            | Status                          |
| ------------------------------------------------------ | ------------------------------- |
| Single dashboard, zero tool-switching                  | Done                            |
| One-click full generation (auto mode)                  | Done                            |
| Hybrid mode (per-section approval & refinement)        | Done                            |
| Editable copy / prompts / scripts                      | Done — every field is editable  |
| Per-section regenerate                                 | Done — `/api/regenerate`        |
| Refine instructions ("more aggressive", etc.)          | Done — `/api/refine`            |
| Transparent intermediate outputs                       | Done — trace panel              |
| Modular AI stack (plug-and-play providers)             | Done — `lib/providers/`         |
| API-first design                                       | Done — all logic behind routes  |
| Runs without API keys (mock fallback)                  | Done — `lib/providers/mock.ts`  |
| MP3 voice synthesis (optional extension)               | Wired — `synthesizeVoice()`     |

---

## Scripts

```bash
npm run dev        # start dev server on http://localhost:3000
npm run build      # production build
npm run start      # serve production build
npm run lint       # next lint
npm run typecheck  # tsc --noEmit
```
