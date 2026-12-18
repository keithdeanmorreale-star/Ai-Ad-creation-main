"use client";

import { Icons } from "./Icon";
import { CopyButton } from "./CopyButton";
import { PanelShell, type PanelStatus } from "./PanelShell";
import type { AdCopy } from "@/lib/schemas";

export function CopyPanel({
  copy,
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
  copy?: AdCopy;
  status: PanelStatus;
  errorMessage?: string;
  onChange: (next: AdCopy) => void;
  onRegenerate: () => void;
  onRefine: () => void;
  refineInstruction: string;
  setRefineInstruction: (s: string) => void;
  isBusy: boolean;
  isRefining: boolean;
}) {
  return (
    <PanelShell
      title="Ad copy"
      subtitle="Headlines, body, hooks & CTA"
      icon={<Icons.fileText className="h-4 w-4" />}
      accent="brand"
      status={status}
      errorMessage={errorMessage}
      count={copy?.headlines.length}
      onRegenerate={onRegenerate}
      onRefine={onRefine}
      refineInstruction={refineInstruction}
      setRefineInstruction={setRefineInstruction}
      isBusy={isBusy}
      isRefining={isRefining}
    >
      {copy && (
        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label !mb-0">Headlines</span>
              <span className="text-[11px] text-ink-400">click to edit</span>
            </div>
            <ul className="space-y-2">
              {copy.headlines.map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700">
                    {i + 1}
                  </span>
                  <textarea
                    className="textarea !min-h-[40px] flex-1 text-sm"
                    rows={1}
                    value={h}
                    onChange={(e) => {
                      const next = [...copy.headlines];
                      next[i] = e.target.value;
                      onChange({ ...copy, headlines: next });
                    }}
                  />
                  <CopyButton text={h} label="" />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label !mb-0">Primary text</span>
              <CopyButton text={copy.primaryText} label="Copy" />
            </div>
            <textarea
              className="textarea text-sm"
              value={copy.primaryText}
              onChange={(e) =>
                onChange({ ...copy, primaryText: e.target.value })
              }
              rows={5}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label !mb-0">Hooks</span>
              <span className="text-[11px] text-ink-400">first lines</span>
            </div>
            <ul className="space-y-2">
              {copy.hooks.map((h, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-violet-50 text-[10px] font-semibold text-violet-700">
                    {i + 1}
                  </span>
                  <textarea
                    className="textarea !min-h-[40px] flex-1 text-sm"
                    rows={1}
                    value={h}
                    onChange={(e) => {
                      const next = [...copy.hooks];
                      next[i] = e.target.value;
                      onChange({ ...copy, hooks: next });
                    }}
                  />
                  <CopyButton text={h} label="" />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label !mb-0">Call to action</span>
              <CopyButton text={copy.cta} label="Copy" />
            </div>
            <input
              className="input text-sm font-medium"
              value={copy.cta}
              onChange={(e) => onChange({ ...copy, cta: e.target.value })}
            />
          </div>
        </div>
      )}
    </PanelShell>
  );
}
