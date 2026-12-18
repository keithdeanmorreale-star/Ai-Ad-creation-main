"use client";

import { useState } from "react";
import { Icons } from "./Icon";
import type { TraceEntry } from "@/lib/schemas";

export function TracePanel({ trace }: { trace: TraceEntry[] }) {
  const [open, setOpen] = useState(false);

  if (trace.length === 0) return null;

  const totalMs = trace.reduce((sum, t) => sum + (t.durationMs ?? 0), 0);
  const anyMocked = trace.some((t) => t.mocked);

  return (
    <div className="card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="card-header w-full !cursor-pointer text-left"
      >
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-emerald-50 text-emerald-600">
            <Icons.cpu className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-ink-900">
              Orchestration trace
            </div>
            <div className="text-[11px] text-ink-500">
              {trace.length} steps · {totalMs}ms total
              {anyMocked ? " · using mock providers" : " · live providers"}
            </div>
          </div>
        </div>
        <span className="flex items-center gap-2 text-xs text-ink-500">
          {open ? "Hide" : "Show"}
          {open ? (
            <Icons.chevronDown className="h-4 w-4" />
          ) : (
            <Icons.chevronRight className="h-4 w-4" />
          )}
        </span>
      </button>

      {open && (
        <div className="card-body">
          <ol className="space-y-2">
            {trace.map((t, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-lg border border-ink-100 bg-ink-50/40 p-3 text-xs"
              >
                <span className="mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center rounded-full bg-white text-[10px] font-semibold text-ink-700">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-ink-900">
                      {t.step}
                    </span>
                    <span className="chip !py-0.5 !text-[10px]">
                      {t.provider}
                      {t.model && t.model !== "mock" ? ` · ${t.model}` : ""}
                    </span>
                    {t.mocked && (
                      <span className="chip !border-amber-200 !bg-amber-50 !py-0.5 !text-[10px] !text-amber-700">
                        mocked
                      </span>
                    )}
                    {typeof t.durationMs === "number" && (
                      <span className="text-ink-500">{t.durationMs}ms</span>
                    )}
                  </div>
                  {t.note && (
                    <div className="mt-1 text-ink-600">{t.note}</div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
