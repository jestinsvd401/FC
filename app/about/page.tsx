"use client";

import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function AboutPage() {
  const { dictionary } = useLanguage();
  return (
    <OrgPage
      title={dictionary.org.about}
      intro="Garden of Hope partners with Migrant Helpdesk so workers in Taiwan can reach safety, health, and language support without giving their name first."
      sections={[
        {
          id: "mission",
          title: dictionary.org.mission,
          body: "Keep migrant workers informed, connected, and able to call for help in their own language. Emergency 1955 stays one tap away. Anonymous chat reaches admitted language staff for medical, legal, and counselor desks.",
        },
        {
          id: "who-we-are",
          title: dictionary.org.whoWeAre,
          body: "Migrant Helpdesk is built for Garden of Hope’s migrant program. Super Admin, administrators, and language desks run the back office. Visitors use Home icons for hotlines, health, safety, community, and home-country support.",
        },
        {
          id: "contact",
          title: dictionary.org.contact,
          body: "Official site: global.goh.org.tw/migrants. For staff tools, open Staff on Home. For danger right now, call 1955. This helpdesk does not replace police, hospitals, or the national hotline.",
        },
      ]}
    />
  );
}
