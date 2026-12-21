"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, ExternalLink, FileText, MousePointerClick } from "lucide-react";
import { isNavActionId, navActionHref, type NavLinkKind } from "@/lib/org-nav";

const ITEM_CLASS =
  "group flex min-h-12 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-black text-amber-300 hover:bg-amber-300 hover:text-zinc-950";

export function NavMenuLink({
  kind,
  target,
  label,
  onDone,
}: {
  kind: NavLinkKind;
  target: string;
  label: string;
  onDone?: () => void;
}) {
  const router = useRouter();

  if (kind === "EXTERNAL") {
    const href = target.startsWith("http") ? target : `https://${target}`;
    return (
      <a
        role="menuitem"
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onDone}
        className={ITEM_CLASS}
      >
        <span>{label}</span>
        <ExternalLink className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
      </a>
    );
  }

  if (kind === "DOCUMENT") {
    const href = target || "#";
    const download = href.split("/").pop() || "document";
    const isPdf = href.toLowerCase().includes(".pdf") || href.includes("/api/media/");
    return (
      <a
        role="menuitem"
        href={href}
        target="_blank"
        rel="noreferrer"
        download={isPdf ? download : undefined}
        onClick={onDone}
        className={ITEM_CLASS}
      >
        <span>{label}</span>
        {isPdf ? (
          <Download className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
        ) : (
          <FileText className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
        )}
      </a>
    );
  }

  if (kind === "ACTION") {
    const href = isNavActionId(target) ? navActionHref(target) : target;
    return (
      <button
        type="button"
        role="menuitem"
        className={`${ITEM_CLASS} w-full`}
        onClick={() => {
          onDone?.();
          if (href.startsWith("mailto:") || href.startsWith("tel:")) {
            window.location.href = href;
            return;
          }
          if (href.startsWith("/")) router.push(href);
        }}
      >
        <span>{label}</span>
        <MousePointerClick className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
      </button>
    );
  }

  const href = target.startsWith("/") ? target : `/${target}`;
  return (
    <Link role="menuitem" href={href} onClick={onDone} className={ITEM_CLASS}>
      <span>{label}</span>
    </Link>
  );
}
