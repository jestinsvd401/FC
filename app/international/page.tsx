"use client";

import { ContactDetails } from "@/components/ContactDetails";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function InternationalPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.international}
        intro="Migrant Helpdesk coordinates language-first protection with partners across languages and borders."
        sections={[
          {
            id: "partnerships",
            title: dictionary.org.partnerships,
            body: "Language desks, clinics with interpreters, and community hosts are admitted by Super Admin before they appear in worker tools. Partner names on community cards stay public; chat staff use desk aliases.",
          },
          {
            id: "advocacy",
            title: dictionary.org.advocacy,
            body: "The helpdesk points workers to labor rights and safety guides instead of informal rumor. Super Admin can publish announcements in one language or all languages at once.",
          },
          {
            id: "network",
            title: dictionary.org.network,
            body: "This app is the migrant program desk. For Migrant Helpdesk phone, email, and address, use Contact or the footer on every public page.",
          },
        ]}
      />
      <ContactDetails />
    </div>
  );
}
