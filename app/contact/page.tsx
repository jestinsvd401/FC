"use client";

import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function ContactPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.contact}
        intro={dictionary.org.contactHint}
        sections={[
          {
            id: "office",
            title: "Garden of Hope",
            body: "Migrant program pages live on the official site. Staff tools are under Staff on Home. Super Admin admits language desks before they can take chats.",
          },
          {
            id: "emergency",
            title: dictionary.nav.emergency,
            body: "Call 1955 for the 24-hour migrant worker hotline. Migrant Helpdesk is at your service 24/7 for language-first guidance, not as a replacement for emergency services.",
          },
        ]}
      />
      <a
        href="https://global.goh.org.tw/migrants/"
        target="_blank"
        rel="noreferrer"
        className="flex min-h-14 items-center justify-center rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
      >
        {dictionary.nav.officialSite}
      </a>
    </div>
  );
}
