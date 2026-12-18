"use client";

import { useState } from "react";
import { Icons } from "./Icon";

export function CopyButton({
  text,
  label = "Copy",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* ignore — clipboard may be blocked */
    }
  }

  const Icon = copied ? Icons.check : Icons.copy;

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`btn-ghost text-xs ${className}`}
      aria-label={`Copy ${label.toLowerCase()}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {copied ? "Copied" : label}
    </button>
  );
}
