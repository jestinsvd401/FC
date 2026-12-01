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
            id: "taiwan-migrants-campaign",
            title: dictionary.org.taiwanCampaign,
            body: "Language-first worker education and helpdesk access in Taiwan. Super Admin can point this menu item to an internal page, an external partner site, an action, or a document.",
          },
          {
            id: "network-of-women-shelters",
            title: dictionary.org.womenShelters,
            body: "Shelter and protection referrals stay on admitted desks. Menu links can open a partner site in a new tab when Super Admin sets an External Link.",
          },
          {
            id: "capacity-building",
            title: dictionary.org.capacityBuilding,
            body: "Training for language staff, administrators, and community hosts. Super Admin admits each account before they appear in worker tools.",
          },
          {
            id: "sister-organizations",
            title: dictionary.org.sisterOrgs,
            body: "Sister organizations can be listed as External Links. The default public link is the migrant program official site until Super Admin sets another URL.",
          },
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
