"use client";

import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function InternationalPage() {
  const { dictionary } = useLanguage();
  return (
    <OrgPage
      title={dictionary.org.international}
      intro="Garden of Hope International Affairs coordinates migrant protection with partners across languages and borders."
      sections={[
        {
          id: "partnerships",
          title: dictionary.org.partnerships,
          body: "Language desks, clinics with interpreters, and community hosts are admitted by Super Admin before they appear in worker tools. Partner names on community cards stay public; chat staff use desk aliases.",
        },
        {
          id: "advocacy",
          title: dictionary.org.advocacy,
          body: "The helpdesk points workers to 1955, labor rights, and safety guides instead of informal rumor. Super Admin can publish announcements in one language or all languages at once.",
        },
        {
          id: "network",
          title: dictionary.org.network,
          body: "This app is the migrant program desk for Garden of Hope. The international site at global.goh.org.tw/migrants carries the foundation’s global pages. Use Official site in the notice bar to leave this helpdesk.",
        },
      ]}
    />
  );
}
