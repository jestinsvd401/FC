"use client";

import {
  Globe,
  HeartPulse,
  Hospital,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { DashboardCard } from "@/components/DashboardCard";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function HomePage() {
  const { dictionary } = useLanguage();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border-4 border-zinc-950 bg-white p-5 shadow-[4px_4px_0_#09090b]">
        <h1 className="text-3xl font-black tracking-tight text-zinc-950">
          {dictionary.appName}
        </h1>
        <p className="mt-2 text-lg font-semibold leading-snug text-zinc-800">
          {dictionary.tagline}
        </p>
        <p className="mt-3 inline-block rounded-lg bg-zinc-950 px-3 py-1 text-sm font-bold text-amber-300">
          {dictionary.stackWired}
        </p>
      </section>

      <section className="grid gap-4" aria-label="Quick access">
        <DashboardCard
          href="tel:1955"
          external
          tone="emergency"
          icon={PhoneCall}
          title={dictionary.home.emergencyHotlines}
          hint={dictionary.home.emergencyHotlinesHint}
        />
        <DashboardCard
          href="/visit?intent=chat"
          tone="chat"
          icon={MessageCircle}
          title={dictionary.home.anonymousChat}
          hint={dictionary.home.anonymousChatHint}
        />
        <DashboardCard
          href="/visit?intent=check-in"
          tone="check"
          icon={HeartPulse}
          title={dictionary.home.selfCheck}
          hint={dictionary.home.selfCheckHint}
        />
        <DashboardCard
          href="/visit?intent=health"
          tone="health"
          icon={Hospital}
          title={dictionary.home.healthNavigation}
          hint={dictionary.home.healthNavigationHint}
        />
        <DashboardCard
          href="/visit?intent=safety"
          tone="safety"
          icon={ShieldCheck}
          title={dictionary.home.workplaceSafety}
          hint={dictionary.home.workplaceSafetyHint}
        />
        <DashboardCard
          href="/visit?intent=community"
          tone="community"
          icon={Users}
          title={dictionary.extra.community}
          hint={dictionary.extra.communityHint}
        />
        <DashboardCard
          href="/visit?intent=home-support"
          tone="home"
          icon={Globe}
          title={dictionary.extra.homeCountry}
          hint={dictionary.extra.homeCountryHint}
        />
      </section>

      <section className="space-y-3" aria-label={dictionary.staff.entryTitle}>
        <p className="text-sm font-black uppercase tracking-wide text-zinc-700">
          {dictionary.staff.officeTitle}
        </p>
        <DashboardCard
          href="/staff"
          tone="staff"
          icon={UserCog}
          title={dictionary.staff.entryTitle}
          hint={dictionary.staff.entryHint}
        />
      </section>
    </div>
  );
}
