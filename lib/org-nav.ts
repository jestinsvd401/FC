import type { Dictionary } from "@/types/i18n";

export type OrgNavItem = {
  href: string;
  label: string;
};

export type OrgNavGroup = {
  id: "about" | "news" | "services" | "international" | "support";
  href: string;
  label: string;
  items: OrgNavItem[];
};

export function orgNav(dictionary: Dictionary): OrgNavGroup[] {
  return [
    {
      id: "about",
      href: "/about",
      label: dictionary.org.about,
      items: [
        { href: "/about#mission", label: dictionary.org.mission },
        { href: "/about#who-we-are", label: dictionary.org.whoWeAre },
        { href: "/about#contact", label: dictionary.org.contact },
      ],
    },
    {
      id: "news",
      href: "/news",
      label: dictionary.org.news,
      items: [
        { href: "/news#latest", label: dictionary.org.latestNews },
        { href: "/news#stories", label: dictionary.org.stories },
        { href: "/news#events", label: dictionary.org.events },
      ],
    },
    {
      id: "services",
      href: "/services",
      label: dictionary.org.services,
      items: [
        { href: "/", label: dictionary.org.helpdesk },
        { href: "/visit?intent=health", label: dictionary.nav.health },
        { href: "/visit?intent=safety", label: dictionary.nav.safety },
        { href: "/visit?intent=community", label: dictionary.nav.community },
        { href: "/visit?intent=home-support", label: dictionary.nav.homeSupport },
        { href: "/visit?intent=emergency", label: dictionary.nav.emergency },
      ],
    },
    {
      id: "international",
      href: "/international",
      label: dictionary.org.international,
      items: [
        { href: "/international#partnerships", label: dictionary.org.partnerships },
        { href: "/international#advocacy", label: dictionary.org.advocacy },
        { href: "/international#network", label: dictionary.org.network },
      ],
    },
    {
      id: "support",
      href: "/support",
      label: dictionary.org.support,
      items: [
        { href: "/support#donate", label: dictionary.org.donate },
        { href: "/support#volunteer", label: dictionary.org.volunteer },
        { href: "/support#partner", label: dictionary.org.partner },
      ],
    },
  ];
}
