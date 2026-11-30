"use client";

import Link from "next/link";
import { ContactDetails } from "@/components/ContactDetails";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export default function ReportPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.report}
        intro={dictionary.org.reportHint}
        sections={[
          {
            id: "helpdesk",
            title: HELPDESK_CONTACT.name,
            body: `Call Migrant Helpdesk at ${HELPDESK_CONTACT.phoneDisplay} (${HELPDESK_CONTACT.hours}) or email ${HELPDESK_CONTACT.email}. Desk: ${HELPDESK_CONTACT.address}`,
          },
          {
            id: "tools",
            title: dictionary.org.helpdesk,
            body: "Use Safety for workplace rights, Health for clinics with interpreters, and Anonymous Chat for Medical, Legal, or Counselor help in your language. You do not have to give your real name first.",
          },
        ]}
      />
      <ContactDetails />
      <div className="grid gap-2">
        <a
          href={`tel:${HELPDESK_CONTACT.phoneTel}`}
          className="flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-red-600 text-lg font-black text-white"
        >
          {HELPDESK_CONTACT.phoneDisplay}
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
