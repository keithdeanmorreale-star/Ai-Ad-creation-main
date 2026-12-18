"use client";

import { Icons } from "./Icon";
import type { ReactNode } from "react";

export type PanelStatus = "empty" | "loading" | "ready" | "error";

export function PanelShell({
  title,
  subtitle,
  icon,
  accent,
  status,
  count,
  onRegenerate,
  onRefine,
  refineInstruction,
  setRefineInstruction,
  isBusy,
  isRefining,
  errorMessage,
  children,
  emptyMessage = "Run a brief to populate this section.",
}: {
  title: string;
  subtitle: string;
  icon: ReactNode;
  accent: "brand" | "violet" | "pink" | "emerald" | "amber";
  status: PanelStatus;
  count?: number;
  onRegenerate?: () => void;
  onRefine?: () => void;
  refineInstruction?: string;
  setRefineInstruction?: (s: string) => void;
  isBusy?: boolean;
  isRefining?: boolean;
  errorMessage?: string;
  children?: ReactNode;
  emptyMessage?: string;
}) {
  const accentMap: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    violet: "bg-violet-50 text-violet-600",
    pink: "bg-pink-50 text-pink-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <section className="card flex flex-col">
      <div className="card-header">
        <div className="flex items-center gap-3">
          <span
            className={`grid h-8 w-8 place-items-center rounded-md ${accentMap[accent]}`}
          >
            {icon}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
            <p className="text-[11px] text-ink-500">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {typeof count === "number" && status === "ready" && (
            <span className="chip">{count} items</span>
          )}
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isBusy || status === "loading"}
              className="btn-secondary text-xs"
              title="Regenerate this section only"
            >
              {isBusy ? (
                <Icons.loader className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Icons.refresh className="h-3.5 w-3.5" />
              )}
              Regenerate
            </button>
          )}
        </div>
      </div>

      <div className="card-body flex-1">
        {status === "empty" && (
          <div className="grid place-items-center rounded-lg border border-dashed border-ink-200 bg-ink-50/40 px-4 py-10 text-center text-sm text-ink-500">
            {emptyMessage}
          </div>
        )}

        {status === "loading" && (
          <div className="space-y-3">
            <div className="shimmer h-4 w-3/4 rounded" />
            <div className="shimmer h-4 w-2/3 rounded" />
            <div className="shimmer h-4 w-5/6 rounded" />
            <div className="shimmer h-20 rounded" />
            <div className="shimmer h-4 w-1/2 rounded" />
          </div>
        )}

        {status === "error" && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <Icons.alert className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <div>
              <div className="font-medium">Generation failed</div>
              <div className="text-red-600/90">
                {errorMessage ?? "Something went wrong. Try regenerating."}
              </div>
            </div>
          </div>
        )}

        {status === "ready" && children}
      </div>

      {status === "ready" && onRefine && setRefineInstruction && (
        <div className="border-t border-ink-100 px-5 py-3">
          <div className="flex items-center gap-2">
            <Icons.wand className="h-4 w-4 flex-shrink-0 text-ink-400" />
            <input
              className="input flex-1 text-xs"
              placeholder="Refine: e.g. make it more aggressive, shorten by 30%..."
              value={refineInstruction ?? ""}
              onChange={(e) => setRefineInstruction(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (refineInstruction ?? "").trim()) {
                  e.preventDefault();
                  onRefine();
                }
              }}
            />
            <button
              type="button"
              className="btn-secondary text-xs"
              onClick={onRefine}
              disabled={isRefining || !(refineInstruction ?? "").trim()}
            >
              {isRefining ? (
                <Icons.loader className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Icons.sparkles className="h-3.5 w-3.5" />
              )}
              Refine
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
