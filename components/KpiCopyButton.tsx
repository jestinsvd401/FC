"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

export function KpiCopyButton({
  text,
  label,
  copiedLabel,
  className,
  children,
  testId,
  layout = "stack",
}: {
  text: string;
  label: string;
  copiedLabel: string;
  className?: string;
  children?: ReactNode;
  testId?: string;
  layout?: "stack" | "row" | "icon";
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  async function onCopy() {
    const value = text.trim();
    if (!value || value === "—") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  const Icon = copied ? Check : Copy;
  const iconClass =
    layout === "stack"
      ? "pointer-events-none absolute top-2 right-2 size-4"
      : "size-4 shrink-0";
  const layoutClass =
    layout === "row"
      ? "inline-flex w-full min-w-0 items-center gap-2"
      : layout === "icon"
        ? "inline-flex items-center justify-center"
        : "relative flex w-full min-w-0 flex-col text-left";

  return (
    <button
      type="button"
      onClick={onCopy}
      disabled={!text.trim() || text.trim() === "—"}
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      data-testid={testId}
      className={`${layoutClass} ${className ?? ""}`}
    >
      {children}
      <Icon className={iconClass} strokeWidth={2.5} aria-hidden />
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </button>
  );
}
