"use client";

import { OrgPage } from "@/components/org/OrgPage";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function NewsPage() {
  const { dictionary } = useLanguage();
  return (
    <OrgPage
      title={dictionary.org.news}
      intro="Updates from the migrant program: service changes, worker stories, and rest-day events that stay public and safe to share."
      sections={[
        {
          id: "latest",
          title: dictionary.org.latestNews,
          body: "Migrant Helpdesk is live with language-first visit flows, anonymous Medical / Legal / Counselor chat, and a Super Admin hub for announcements, Home icons, and staff admission. Home banners can be published without a code release.",
        },
        {
          id: "stories",
          title: dictionary.org.stories,
          body: "Workers use the desk to check overtime questions, find clinics with interpreters, and join vetted rest-day circles. Names stay off the chat record unless a person chooses to share them with admitted staff.",
        },
        {
          id: "events",
          title: dictionary.org.events,
          body: "Community events listed in the helpdesk are vetted meetups — park picnics, cooking groups, and daylight trails. Hosts use aliases. Check Community on Home for current dates and cities.",
        },
      ]}
    />
  );
}
