"use client";

import { Icons } from "./Icon";
import { CopyButton } from "./CopyButton";
import { PanelShell, type PanelStatus } from "./PanelShell";
import type { ImagePrompts } from "@/lib/schemas";

export function PromptsPanel({
  prompts,
  status,
  errorMessage,
  onChange,
  onRegenerate,
  onRefine,
  refineInstruction,
  setRefineInstruction,
  isBusy,
  isRefining,
}: {
  prompts?: ImagePrompts;
  status: PanelStatus;
  errorMessage?: string;
  onChange: (next: ImagePrompts) => void;
  onRegenerate: () => void;
  onRefine: () => void;
  refineInstruction: string;
  setRefineInstruction: (s: string) => void;
  isBusy: boolean;
  isRefining: boolean;
}) {
  return (
    <PanelShell
      title="Image prompts"
      subtitle="DALL·E / Midjourney / SD"
      icon={<Icons.image className="h-4 w-4" />}
      accent="violet"
      status={status}
      errorMessage={errorMessage}
      count={prompts?.length}
      onRegenerate={onRegenerate}
      onRefine={onRefine}
      refineInstruction={refineInstruction}
      setRefineInstruction={setRefineInstruction}
      isBusy={isBusy}
      isRefining={isRefining}
    >
      {prompts && (
        <ul className="space-y-3">
          {prompts.map((p, i) => (
            <li
              key={i}
              className="rounded-lg border border-ink-100 bg-ink-50/40 p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <input
                  className="input !w-auto !border-transparent !bg-transparent !p-0 text-xs font-semibold uppercase tracking-wide text-violet-700 shadow-none focus:!ring-0"
                  value={p.style}
                  onChange={(e) => {
                    const next = [...prompts];
                    next[i] = { ...p, style: e.target.value };
                    onChange(next);
                  }}
                />
                <CopyButton text={p.prompt} label="Copy" />
              </div>
              <textarea
                className="textarea text-sm"
                rows={3}
                value={p.prompt}
                onChange={(e) => {
                  const next = [...prompts];
                  next[i] = { ...p, prompt: e.target.value };
                  onChange(next);
                }}
              />
              {p.negativePrompt !== undefined && (
                <details className="mt-2 text-xs text-ink-600">
                  <summary className="cursor-pointer select-none text-ink-500 hover:text-ink-700">
                    Negative prompt
                  </summary>
                  <textarea
                    className="textarea mt-1.5 !min-h-[40px] text-xs"
                    rows={2}
                    placeholder="things to avoid..."
                    value={p.negativePrompt}
                    onChange={(e) => {
                      const next = [...prompts];
                      next[i] = { ...p, negativePrompt: e.target.value };
                      onChange(next);
                    }}
                  />
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  );
}
