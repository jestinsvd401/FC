"use client";

import Link from "next/link";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function ServicesPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.services}
        intro="Initiatives for migrant workers in Taiwan: emergency access, health navigation, workplace safety, community, and home-country support."
        sections={[
          {
            id: "helpdesk",
            title: dictionary.org.helpdesk,
            body: "The Home screen is the worker desk. Choose a language, then pick an icon. Anonymous chat is only for Medical, Legal, and Counselor. Other icons open their own options.",
          },
        ]}
      />
      <ul className="grid gap-2">
        {[
          { href: "/", label: dictionary.org.helpdesk },
          { href: "/visit?intent=emergency", label: dictionary.nav.emergency },
          { href: "/visit?intent=health", label: dictionary.nav.health },
          { href: "/visit?intent=safety", label: dictionary.nav.safety },
          { href: "/visit?intent=community", label: dictionary.nav.community },
          { href: "/visit?intent=home-support", label: dictionary.nav.homeSupport },
        ].map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex min-h-12 items-center rounded-xl border-4 border-zinc-950 bg-amber-300 px-4 text-lg font-black hover:bg-zinc-950 hover:text-amber-300"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
