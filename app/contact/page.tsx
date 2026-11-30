"use client";

import { ContactDetails } from "@/components/ContactDetails";
import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export default function ContactPage() {
  const { dictionary } = useLanguage();
  return (
    <div className="space-y-4">
      <OrgPage
        title={dictionary.org.contact}
        intro={dictionary.org.contactHint}
        sections={[
          {
            id: "desk",
            title: HELPDESK_CONTACT.name,
            body: `${HELPDESK_CONTACT.hours}. Phone ${HELPDESK_CONTACT.phoneDisplay}. Email ${HELPDESK_CONTACT.email}. ${HELPDESK_CONTACT.address}`,
          },
          {
            id: "staff",
            title: dictionary.nav.staff,
            body: "Language staff and administrators sign in under Staff on Home. Super Admin admits each desk before chats open.",
          },
        ]}
      />
      <ContactDetails />
    </div>
  );
}
