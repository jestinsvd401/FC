"use client";

import { ContactDetails } from "@/components/ContactDetails";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export default function AboutPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.about}
        intro="Migrant Helpdesk helps workers in Taiwan reach safety, health, and language support without giving their name first."
        sections={[
          {
            id: "mission",
            title: dictionary.org.mission,
            body: "Keep migrant workers informed, connected, and able to call for help in their own language. Anonymous chat reaches admitted language staff for medical, legal, and counselor desks.",
          },
          {
            id: "who-we-are",
            title: dictionary.org.whoWeAre,
            body: "Super Admin, administrators, and language desks run the back office. Visitors use Home icons for hotlines, health, safety, community, and home-country support.",
          },
          {
            id: "contact",
            title: dictionary.org.contact,
            body: `Phone ${HELPDESK_CONTACT.phoneDisplay}. Email ${HELPDESK_CONTACT.email}. ${HELPDESK_CONTACT.address}. ${HELPDESK_CONTACT.hours}.`,
          },
        ]}
      />
      <ContactDetails heading={dictionary.org.contact} />
    </div>
  );
}
