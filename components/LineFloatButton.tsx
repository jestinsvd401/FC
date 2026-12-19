"use client";

import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";
import { iconHoverClass } from "@/lib/icon-hover";

function LineMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M12 2C6.226 2 1.5 5.827 1.5 10.545c0 4.22 3.746 7.762 8.81 8.42.343.074.81.226.928.517.107.265.07.68.034.953l-.15.9c-.046.268-.217 1.054.926.576 1.14-.478 6.104-3.597 8.33-6.156 2.04-2.18 2.622-4.39 2.622-6.21C22.5 5.827 17.774 2 12 2z"
      />
    </svg>
  );
}

export function LineFloatButton() {
  return (
    <a
      href={HELPDESK_CONTACT.lineUrl}
      target="_blank"
      rel="noopener noreferrer"
      title="Add on LINE — opens the app on mobile, or a QR to scan on desktop"
      aria-label="Add Migrant Helpdesk on LINE"
      className={`fixed z-50 inline-flex size-14 items-center justify-center rounded-2xl border-4 bg-[#06C755] text-white shadow-[4px_4px_0_#09090b] sm:size-16 ${iconHoverClass} right-[max(0.75rem,env(safe-area-inset-right))] bottom-[calc(5.25rem+env(safe-area-inset-bottom))]`}
    >
      <LineMark className="size-8 sm:size-9" />
      <span className="sr-only">LINE</span>
    </a>
  );
}
