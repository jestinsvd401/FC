import type { LucideIcon } from "lucide-react";
import { LiveKpiCard, type LiveKpiTone } from "@/components/LiveKpiCard";

type StatKpiCardProps = {
  tone: LiveKpiTone;
  icon: LucideIcon;
  title: string;
  hint: string;
  value: string;
  extra?: string;
  footer: string;
  testId: string;
  busy?: boolean;
};

export function StatKpiCard({
  tone,
  icon,
  title,
  hint,
  value,
  extra,
  footer,
  testId,
  busy,
}: StatKpiCardProps) {
  return (
    <LiveKpiCard
      tone={tone}
      icon={icon}
      title={title}
      hint={hint}
      extra={extra}
      footer={footer}
      testId={testId}
      busy={busy}
    >
      <p className="mh-kpi-value min-h-16 break-words text-4xl font-black leading-tight tracking-tight sm:text-5xl">
        {value}
      </p>
    </LiveKpiCard>
  );
}
