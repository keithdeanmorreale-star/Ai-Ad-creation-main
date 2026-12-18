"use client";

import { useEffect, useState } from "react";
import { Icons } from "./Icon";

type Health = {
  ok: boolean;
  providers: {
    openai: boolean;
    anthropic: boolean;
    gemini: boolean;
    elevenlabs: boolean;
  };
};

export function ProviderBadge() {
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((j) => setHealth(j))
      .catch(() => setHealth(null));
  }, []);

  if (!health) {
    return (
      <span className="chip text-ink-400">
        <Icons.loader className="h-3 w-3 animate-spin" />
        Checking providers
      </span>
    );
  }

  const items: { key: keyof Health["providers"]; label: string }[] = [
    { key: "openai", label: "OpenAI" },
    { key: "anthropic", label: "Claude" },
    { key: "gemini", label: "Gemini" },
    { key: "elevenlabs", label: "ElevenLabs" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {items.map((it) => {
        const live = health.providers[it.key];
        return (
          <span
            key={it.key}
            className={`chip !py-0.5 !text-[10px] ${
              live
                ? "!border-emerald-200 !bg-emerald-50 !text-emerald-700"
                : "!border-ink-200 !bg-ink-50 !text-ink-500"
            }`}
            title={live ? "API key configured" : "Mocked (no key set)"}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                live ? "bg-emerald-500" : "bg-ink-300"
              }`}
            />
            {it.label}
          </span>
        );
      })}
    </div>
  );
}
