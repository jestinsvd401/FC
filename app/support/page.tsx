"use client";

import { ContactDetails } from "@/components/ContactDetails";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export default function SupportPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.support}
        intro="Help keep language desks, clinics, and rest-day groups available to migrant workers."
        sections={[
          {
            id: "donate",
            title: dictionary.org.donate,
            body: `Give through Migrant Helpdesk: ${HELPDESK_CONTACT.email} or the desk at ${HELPDESK_CONTACT.address}. Do not send cash to chat volunteers.`,
          },
          {
            id: "volunteer",
            title: dictionary.org.volunteer,
            body: "Language staff and administrators register under Staff, then wait for Super Admin admission. Counselor, Medical, and Legal desks only see chats that match language and help type.",
          },
          {
            id: "partner",
            title: dictionary.org.partner,
            body: `Clinics, unions, churches, and community hosts can be listed by Super Admin. Email ${HELPDESK_CONTACT.email} or call ${HELPDESK_CONTACT.phoneDisplay}. Workers never have to share a home address to join a listed event.`,
          },
        ]}
      />
      <ContactDetails />
    </div>
  );
}
