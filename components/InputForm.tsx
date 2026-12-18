"use client";

import { Icons } from "./Icon";
import type {
  AdAngle,
  AdLength,
  Brief,
  Platform,
  Tone,
} from "@/lib/schemas";

const ANGLES: { value: AdAngle; label: string; hint: string }[] = [
  { value: "benefit-driven", label: "Benefit-driven", hint: "Lead with outcomes" },
  { value: "pain-point", label: "Pain point", hint: "Lead with the problem" },
  { value: "emotional-hook", label: "Emotional hook", hint: "Identity & feeling" },
  { value: "urgency", label: "Urgency", hint: "Act now" },
  { value: "social-proof", label: "Social proof", hint: "Numbers & validation" },
  { value: "curiosity", label: "Curiosity", hint: "Open loop" },
];

const TONES: Tone[] = [
  "professional",
  "casual",
  "playful",
  "aggressive",
  "emotional",
  "urgent",
];

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "tiktok", label: "TikTok" },
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "google", label: "Google" },
  { value: "generic", label: "Generic" },
];

const LENGTHS: AdLength[] = ["short", "medium", "long"];

export function InputForm({
  brief,
  onChange,
  onSubmit,
  isGenerating,
  mode,
  onModeChange,
}: {
  brief: Brief;
  onChange: (next: Brief) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  mode: "auto" | "hybrid";
  onModeChange: (mode: "auto" | "hybrid") => void;
}) {
  function update<K extends keyof Brief>(key: K, value: Brief[K]) {
    onChange({ ...brief, [key]: value });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="card"
    >
      <div className="card-header">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-50 text-brand-600">
            <Icons.list className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-ink-900">Campaign brief</h2>
        </div>
        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>

      <div className="card-body space-y-5">
        <div>
          <label className="label">Product name</label>
          <input
            className="input"
            placeholder="e.g. Smart Water Bottle"
            value={brief.productName}
            onChange={(e) => update("productName", e.target.value)}
            required
          />
        </div>

        <div>
          <label className="label">Target audience</label>
          <input
            className="input"
            placeholder="e.g. Fitness enthusiasts aged 25-40 who train 4x/week"
            value={brief.targetAudience}
            onChange={(e) => update("targetAudience", e.target.value)}
            required
          />
        </div>

        <div>
          <label className="label">Ad angle</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ANGLES.map((a) => {
              const active = brief.adAngle === a.value;
              return (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => update("adAngle", a.value)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                    active
                      ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500/30"
                      : "border-ink-200 bg-white hover:border-ink-300"
                  }`}
                >
                  <div
                    className={`text-sm font-medium ${
                      active ? "text-brand-700" : "text-ink-900"
                    }`}
                  >
                    {a.label}
                  </div>
                  <div className="text-[11px] text-ink-500">{a.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Tone</label>
            <select
              className="select"
              value={brief.tone}
              onChange={(e) => update("tone", e.target.value as Tone)}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Platform</label>
            <select
              className="select"
              value={brief.platform}
              onChange={(e) =>
                update("platform", e.target.value as Platform)
              }
            >
              {PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Length</label>
            <select
              className="select"
              value={brief.adLength}
              onChange={(e) =>
                update("adLength", e.target.value as AdLength)
              }
            >
              {LENGTHS.map((l) => (
                <option key={l} value={l}>
                  {l.charAt(0).toUpperCase() + l.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Notes (optional)</label>
          <textarea
            className="textarea"
            placeholder="Anything specific — competitor angles, words to avoid, brand voice quirks..."
            value={brief.notes ?? ""}
            onChange={(e) => update("notes", e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn-primary w-full text-sm"
          disabled={isGenerating || !brief.productName || !brief.targetAudience}
        >
          {isGenerating ? (
            <>
              <Icons.loader className="h-4 w-4 animate-spin" />
              Generating full ad package...
            </>
          ) : (
            <>
              <Icons.sparkles className="h-4 w-4" />
              {mode === "auto"
                ? "Generate full ad package"
                : "Start step-by-step generation"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function ModeToggle({
  mode,
  onChange,
}: {
  mode: "auto" | "hybrid";
  onChange: (m: "auto" | "hybrid") => void;
}) {
  return (
    <div
      role="tablist"
      className="inline-flex rounded-lg border border-ink-200 bg-white p-0.5 text-xs"
    >
      <button
        role="tab"
        aria-selected={mode === "auto"}
        type="button"
        onClick={() => onChange("auto")}
        className={`flex items-center gap-1 rounded-md px-2 py-1 transition ${
          mode === "auto"
            ? "bg-brand-600 text-white"
            : "text-ink-600 hover:bg-ink-50"
        }`}
        title="One-click full generation"
      >
        <Icons.zap className="h-3.5 w-3.5" />
        Auto
      </button>
      <button
        role="tab"
        aria-selected={mode === "hybrid"}
        type="button"
        onClick={() => onChange("hybrid")}
        className={`flex items-center gap-1 rounded-md px-2 py-1 transition ${
          mode === "hybrid"
            ? "bg-brand-600 text-white"
            : "text-ink-600 hover:bg-ink-50"
        }`}
        title="Step-by-step approval before each section"
      >
        <Icons.layers className="h-3.5 w-3.5" />
        Hybrid
      </button>
    </div>
  );
}
