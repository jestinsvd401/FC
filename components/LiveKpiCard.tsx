import type { LucideIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { iconHoverClass, kpiCardClass } from "@/lib/icon-hover";

const tones = {
  weather: {
    card: "bg-sky-800",
    icon: "text-sky-800",
    extra: "text-sky-100",
    footer: "text-sky-100",
  },
  exchange: {
    card: "bg-emerald-800",
    icon: "text-emerald-800",
    extra: "text-emerald-100",
    footer: "text-emerald-100",
  },
  health: {
    card: "bg-rose-800",
    icon: "text-rose-800",
    extra: "text-rose-100",
    footer: "text-rose-100",
  },
  users: {
    card: "bg-indigo-800",
    icon: "text-indigo-800",
    extra: "text-indigo-100",
    footer: "text-indigo-100",
  },
  selfcheck: {
    card: "bg-violet-800",
    icon: "text-violet-800",
    extra: "text-violet-100",
    footer: "text-violet-100",
  },
  announcements: {
    card: "bg-orange-700",
    icon: "text-orange-800",
    extra: "text-orange-100",
    footer: "text-orange-100",
  },
  pending: {
    card: "bg-amber-700",
    icon: "text-amber-800",
    extra: "text-amber-50",
    footer: "text-amber-50",
  },
  language: {
    card: "bg-zinc-950",
    icon: "text-zinc-950",
    extra: "text-amber-200",
    footer: "text-amber-200",
  },
  chats: {
    card: "bg-blue-800",
    icon: "text-blue-800",
    extra: "text-blue-100",
    footer: "text-blue-100",
  },
} as const;

export type LiveKpiTone = keyof typeof tones;

type LiveKpiCardProps = {
  tone: LiveKpiTone;
  icon: LucideIcon;
  title: string;
  hint: string;
  extra?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
  testId: string;
  busy?: boolean;
} & Omit<HTMLAttributes<HTMLElement>, "title" | "children">;

export function LiveKpiCard({
  tone,
  icon: Icon,
  title,
  hint,
  extra,
  footer,
  children,
  testId,
  busy,
  className,
  ...articleProps
}: LiveKpiCardProps) {
  const t = tones[tone];

  return (
    <section
      aria-label={title}
      data-testid={testId}
      className="flex h-full min-w-0 flex-col"
    >
      <article
        {...articleProps}
        className={`group flex h-full min-h-0 min-w-0 flex-col rounded-2xl border-4 p-4 text-white shadow-[4px_4px_0_#09090b] ${t.card} ${kpiCardClass} ${className ?? ""}`}
        aria-busy={busy}
      >
        <header className="mb-4 flex shrink-0 items-center gap-3">
          <span
            className={`mh-kpi-icon flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 bg-white ${iconHoverClass} ${t.icon}`}
          >
            <Icon className="size-8" strokeWidth={2.5} aria-hidden />
          </span>
          <div className="flex min-h-14 min-w-0 flex-1 flex-col justify-center text-left">
            <h2 className="mh-kpi-title text-xl font-black leading-tight">{title}</h2>
            <p className="mh-kpi-label mt-1 text-sm font-semibold leading-snug opacity-95">
              {hint}
            </p>
            {extra ? (
              <p className={`mh-kpi-label mt-1 text-xs font-bold leading-snug ${t.extra}`}>
                {extra}
              </p>
            ) : null}
          </div>
        </header>
        <div className="mh-kpi-body flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
        <div
          className={`mh-kpi-footer mt-auto shrink-0 space-y-1 pt-3 text-xs font-bold uppercase tracking-wide ${t.footer}`}
        >
          {footer}
        </div>
      </article>
    </section>
  );
}
