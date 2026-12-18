"use client";

import { Icons } from "./Icon";
import { CopyButton } from "./CopyButton";
import { PanelShell, type PanelStatus } from "./PanelShell";
import type { VoiceScripts } from "@/lib/schemas";

export function ScriptPanel({
  scripts,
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
  scripts?: VoiceScripts;
  status: PanelStatus;
  errorMessage?: string;
  onChange: (next: VoiceScripts) => void;
  onRegenerate: () => void;
  onRefine: () => void;
  refineInstruction: string;
  setRefineInstruction: (s: string) => void;
  isBusy: boolean;
  isRefining: boolean;
}) {
  return (
    <PanelShell
      title="Voice scripts"
      subtitle="ElevenLabs-ready, with pacing"
      icon={<Icons.mic className="h-4 w-4" />}
      accent="pink"
      status={status}
      errorMessage={errorMessage}
      count={scripts?.length}
      onRegenerate={onRegenerate}
      onRefine={onRefine}
      refineInstruction={refineInstruction}
      setRefineInstruction={setRefineInstruction}
      isBusy={isBusy}
      isRefining={isRefining}
    >
      {scripts && (
        <ul className="space-y-3">
          {scripts.map((s, i) => (
            <li
              key={i}
              className="rounded-lg border border-ink-100 bg-ink-50/40 p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <input
                  className="input !w-auto !border-transparent !bg-transparent !p-0 text-xs font-semibold uppercase tracking-wide text-pink-700 shadow-none focus:!ring-0"
                  value={s.variant}
                  onChange={(e) => {
                    const next = [...scripts];
                    next[i] = { ...s, variant: e.target.value };
                    onChange(next);
                  }}
                />
                <CopyButton text={s.script} label="Copy script" />
              </div>
              <textarea
                className="textarea text-sm leading-relaxed"
                rows={5}
                value={s.script}
                onChange={(e) => {
                  const next = [...scripts];
                  next[i] = { ...s, script: e.target.value };
                  onChange(next);
                }}
              />
              {s.pacingNotes !== undefined && (
                <div className="mt-2">
                  <label className="label !mb-1">Pacing notes</label>
                  <input
                    className="input text-xs"
                    placeholder="Delivery direction for the voice actor / TTS..."
                    value={s.pacingNotes}
                    onChange={(e) => {
                      const next = [...scripts];
                      next[i] = { ...s, pacingNotes: e.target.value };
                      onChange(next);
                    }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  );
}
