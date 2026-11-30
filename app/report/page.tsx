"use client";

import Link from "next/link";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function ReportPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.report}
        intro={dictionary.org.reportHint}
        sections={[
          {
            id: "hotline",
            title: dictionary.nav.emergency,
            body: "If you are in danger now, call 1955 (24-hour migrant worker hotline) or local emergency services. This page does not replace the police or a hospital.",
          },
          {
            id: "helpdesk",
            title: dictionary.org.helpdesk,
            body: "Use Safety for workplace rights, Health for clinics with interpreters, and Anonymous Chat for Medical, Legal, or Counselor help in your language. You do not have to give your real name first.",
          },
        ]}
      />
      <div className="grid gap-2">
        <a
          href="tel:1955"
          className="flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-red-600 text-lg font-black text-white"
        >
          1955
        </a>
        <Link
          href="/visit?intent=safety"
          className="flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-amber-300 text-lg font-black"
        >
          {dictionary.nav.safety}
        </Link>
        <Link
          href="/visit?intent=chat"
          className="flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-white text-lg font-black"
        >
          {dictionary.nav.chat}
        </Link>
      </div>
    </div>
  );
}
