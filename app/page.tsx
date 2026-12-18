"use client";

import { useState } from "react";
import { Icons } from "@/components/Icon";
import { InputForm } from "@/components/InputForm";
import { CopyPanel } from "@/components/CopyPanel";
import { PromptsPanel } from "@/components/PromptsPanel";
import { ScriptPanel } from "@/components/ScriptPanel";
import { TracePanel } from "@/components/TracePanel";
import { ProviderBadge } from "@/components/ProviderBadge";
import type { PanelStatus } from "@/components/PanelShell";
import type {
  AdCopy,
  AdPackage,
  Brief,
  ImagePrompts,
  Section,
  TraceEntry,
  VoiceScripts,
} from "@/lib/schemas";

type SectionState = {
  status: PanelStatus;
  error?: string;
  refining: boolean;
  refineInstruction: string;
  busy: boolean;
};

const initialSection: SectionState = {
  status: "empty",
  refining: false,
  refineInstruction: "",
  busy: false,
};

const defaultBrief: Brief = {
  productName: "",
  targetAudience: "",
  adAngle: "benefit-driven",
  tone: "casual",
  platform: "generic",
  adLength: "medium",
  notes: "",
};

export default function Page() {
  const [brief, setBrief] = useState<Brief>(defaultBrief);
  const [mode, setMode] = useState<"auto" | "hybrid">("auto");
  const [pkg, setPkg] = useState<Partial<AdPackage>>({});
  const [trace, setTrace] = useState<TraceEntry[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const [copyState, setCopyState] = useState<SectionState>(initialSection);
  const [promptsState, setPromptsState] = useState<SectionState>(initialSection);
  const [scriptState, setScriptState] = useState<SectionState>(initialSection);

  const stateOf = (s: Section) =>
    s === "copy" ? copyState : s === "imagePrompts" ? promptsState : scriptState;
  const setStateOf = (s: Section, next: SectionState) => {
    if (s === "copy") setCopyState(next);
    else if (s === "imagePrompts") setPromptsState(next);
    else setScriptState(next);
  };

  /* --------------------------------------------------------------- */
  /*  Full pipeline                                                  */
  /* --------------------------------------------------------------- */
  async function handleGenerate() {
    setIsGenerating(true);
    setGlobalError(null);
    setCopyState({ ...initialSection, status: "loading" });
    setPromptsState({ ...initialSection, status: "loading" });
    setScriptState({ ...initialSection, status: "loading" });
    setTrace([]);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(brief),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");

      setPkg(data.package);
      setTrace(data.trace);
      setCopyState({ ...initialSection, status: "ready" });
      setPromptsState({ ...initialSection, status: "ready" });
      setScriptState({ ...initialSection, status: "ready" });
    } catch (err) {
      const message = (err as Error).message;
      setGlobalError(message);
      setCopyState({ ...initialSection, status: "error", error: message });
      setPromptsState({ ...initialSection, status: "error", error: message });
      setScriptState({ ...initialSection, status: "error", error: message });
    } finally {
      setIsGenerating(false);
    }
  }

  /* --------------------------------------------------------------- */
  /*  Per-section regenerate                                         */
  /* --------------------------------------------------------------- */
  async function handleRegenerate(section: Section) {
    setStateOf(section, { ...stateOf(section), busy: true, status: "loading" });

    try {
      const res = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief, section, current: pkg }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Regenerate failed");

      setPkg((p) => ({ ...p, [section]: data.data }));
      setTrace((t) => [...t, ...data.trace]);
      setStateOf(section, {
        ...initialSection,
        status: "ready",
        refineInstruction: stateOf(section).refineInstruction,
      });
    } catch (err) {
      setStateOf(section, {
        ...initialSection,
        status: "error",
        error: (err as Error).message,
      });
    }
  }

  /* --------------------------------------------------------------- */
  /*  Per-section refine                                             */
  /* --------------------------------------------------------------- */
  async function handleRefine(section: Section) {
    const current = stateOf(section);
    if (!current.refineInstruction.trim()) return;

    setStateOf(section, { ...current, refining: true });

    try {
      const res = await fetch("/api/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief,
          section,
          current: pkg,
          instruction: current.refineInstruction,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Refine failed");

      setPkg((p) => ({ ...p, [section]: data.data }));
      setTrace((t) => [...t, ...data.trace]);
      setStateOf(section, {
        ...current,
        refining: false,
        refineInstruction: "",
        status: "ready",
      });
    } catch (err) {
      setStateOf(section, {
        ...current,
        refining: false,
        status: "error",
        error: (err as Error).message,
      });
    }
  }

  /* --------------------------------------------------------------- */
  /*  Editing                                                         */
  /* --------------------------------------------------------------- */
  const updateCopy = (next: AdCopy) =>
    setPkg((p) => ({ ...p, copy: next }));
  const updatePrompts = (next: ImagePrompts) =>
    setPkg((p) => ({ ...p, imagePrompts: next }));
  const updateScripts = (next: VoiceScripts) =>
    setPkg((p) => ({ ...p, voiceScripts: next }));

  /* --------------------------------------------------------------- */
  /*  Export full package                                            */
  /* --------------------------------------------------------------- */
  function exportJson() {
    const blob = new Blob(
      [JSON.stringify({ brief, package: pkg, trace }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = (brief.productName || "ad-package")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `${safeName}-ad-package.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const hasAny =
    pkg.copy || pkg.imagePrompts || pkg.voiceScripts;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:py-12">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1 text-[11px] font-medium text-ink-600 shadow-sm">
            <Icons.sparkles className="h-3.5 w-3.5 text-brand-600" />
            AI Ad Creation Platform
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-900 lg:text-4xl">
            One brief in.{" "}
            <span className="bg-gradient-to-r from-brand-600 via-violet-600 to-pink-600 bg-clip-text text-transparent">
              A complete ad package out.
            </span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-600">
            Copy, image prompts, and voice scripts — generated, structured,
            and editable in one place. No tool-switching, no black box.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <ProviderBadge />
          {hasAny && (
            <button
              type="button"
              onClick={exportJson}
              className="btn-secondary text-xs"
            >
              <Icons.fileText className="h-3.5 w-3.5" />
              Export package (JSON)
            </button>
          )}
        </div>
      </header>

      {globalError && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <Icons.alert className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <div>
            <div className="font-medium">Generation error</div>
            <div className="text-red-600/90">{globalError}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: brief */}
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="lg:sticky lg:top-6">
            <InputForm
              brief={brief}
              onChange={setBrief}
              onSubmit={handleGenerate}
              isGenerating={isGenerating}
              mode={mode}
              onModeChange={setMode}
            />
            {mode === "hybrid" && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <strong>Hybrid mode:</strong> generation runs once, then you can
                approve, edit, refine, or regenerate each section independently
                before moving on. Use the controls on each panel.
              </div>
            )}
          </div>
        </div>

        {/* Right: outputs */}
        <div className="space-y-6 lg:col-span-8 xl:col-span-9">
          <CopyPanel
            copy={pkg.copy}
            status={copyState.status}
            errorMessage={copyState.error}
            onChange={updateCopy}
            onRegenerate={() => handleRegenerate("copy")}
            onRefine={() => handleRefine("copy")}
            refineInstruction={copyState.refineInstruction}
            setRefineInstruction={(s) =>
              setCopyState((cs) => ({ ...cs, refineInstruction: s }))
            }
            isBusy={copyState.busy}
            isRefining={copyState.refining}
          />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <PromptsPanel
              prompts={pkg.imagePrompts}
              status={promptsState.status}
              errorMessage={promptsState.error}
              onChange={updatePrompts}
              onRegenerate={() => handleRegenerate("imagePrompts")}
              onRefine={() => handleRefine("imagePrompts")}
              refineInstruction={promptsState.refineInstruction}
              setRefineInstruction={(s) =>
                setPromptsState((ps) => ({ ...ps, refineInstruction: s }))
              }
              isBusy={promptsState.busy}
              isRefining={promptsState.refining}
            />

            <ScriptPanel
              scripts={pkg.voiceScripts}
              status={scriptState.status}
              errorMessage={scriptState.error}
              onChange={updateScripts}
              onRegenerate={() => handleRegenerate("voiceScripts")}
              onRefine={() => handleRefine("voiceScripts")}
              refineInstruction={scriptState.refineInstruction}
              setRefineInstruction={(s) =>
                setScriptState((ss) => ({ ...ss, refineInstruction: s }))
              }
              isBusy={scriptState.busy}
              isRefining={scriptState.refining}
            />
          </div>

          <TracePanel trace={trace} />
        </div>
      </div>

      <footer className="mt-10 text-center text-xs text-ink-500">
        <span>Modular providers · streaming-friendly · API-first.</span>
      </footer>
    </main>
  );
}
