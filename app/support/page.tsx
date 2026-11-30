"use client";

import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function SupportPage() {
  const { dictionary } = useLanguage();
  return (
    <OrgPage
      title={dictionary.org.support}
      intro="Help keep language desks, clinics, and rest-day groups available to migrant workers."
      sections={[
        {
          id: "donate",
          title: dictionary.org.donate,
          body: "Gifts through Garden of Hope support interpreters, outreach, and this helpdesk. Follow Official site in the notice bar for current giving channels. Do not send cash to chat volunteers.",
        },
        {
          id: "volunteer",
          title: dictionary.org.volunteer,
          body: "Language staff and administrators register under Staff, then wait for Super Admin admission. Counselor, Medical, and Legal desks only see chats that match language and help type.",
        },
        {
          id: "partner",
          title: dictionary.org.partner,
          body: "Clinics, unions, churches, and community hosts can be listed by Super Admin in content tools. Partnerships stay vetted. Workers never have to share a home address to join a listed event.",
        },
      ]}
    />
  );
}
