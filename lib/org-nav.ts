import type { Dictionary } from "@/types/i18n";

export const NAV_GROUP_IDS = ["about", "news", "services", "international", "support"] as const;
export const NAV_LINK_KINDS = ["INTERNAL", "EXTERNAL", "ACTION", "DOCUMENT"] as const;

export type NavGroupId = (typeof NAV_GROUP_IDS)[number];
export type NavLinkKind = (typeof NAV_LINK_KINDS)[number];

export type NavMenuItemRecord = {
  id: string;
  groupId: NavGroupId;
  label: string;
  kind: NavLinkKind;
  target: string;
  sortOrder: number;
  enabled: boolean;
};

export type OrgNavItem = {
  id: string;
  href: string;
  label: string;
  kind: NavLinkKind;
  target: string;
};

export type OrgNavGroup = {
  id: NavGroupId;
  href: string;
  label: string;
  items: OrgNavItem[];
};

export const NAV_ACTIONS = [
  { id: "open-chat", href: "/visit?intent=chat" },
  { id: "open-report", href: "/report" },
  { id: "open-contact", href: "/contact" },
  { id: "open-emergency", href: "/emergency" },
  { id: "register-staff", href: "/staff/register?role=LANGUAGE_STAFF" },
  { id: "email-helpdesk", href: "mailto:hello@migrant-helpdesk.tw" },
  { id: "call-1955", href: "tel:1955" },
] as const;

export type NavActionId = (typeof NAV_ACTIONS)[number]["id"];

export function isNavGroupId(value: string): value is NavGroupId {
  return NAV_GROUP_IDS.includes(value as NavGroupId);
}

export function isNavLinkKind(value: string): value is NavLinkKind {
  return NAV_LINK_KINDS.includes(value as NavLinkKind);
}

export function isNavActionId(value: string): value is NavActionId {
  return NAV_ACTIONS.some((item) => item.id === value);
}

export function navActionHref(id: string) {
  return NAV_ACTIONS.find((item) => item.id === id)?.href ?? id;
}

const OFFICIAL_SITE = "https://global.goh.org.tw/migrants/";

type NavCopy = {
  org: Pick<
    Dictionary["org"],
    | "mission"
    | "whoWeAre"
    | "contact"
    | "team"
    | "latestNews"
    | "stories"
    | "publications"
    | "events"
    | "helpdesk"
    | "medical"
    | "legal"
    | "counselor"
    | "taiwanCampaign"
    | "womenShelters"
    | "capacityBuilding"
    | "sisterOrgs"
    | "network"
    | "donate"
    | "volunteer"
    | "partner"
    | "share"
  >;
  nav: Pick<Dictionary["nav"], "homeSupport" | "emergency">;
};

export function defaultNavItems(dictionary: NavCopy): NavMenuItemRecord[] {
  return [
    { id: "nav-about-mission", groupId: "about", label: dictionary.org.mission, kind: "INTERNAL", target: "/about#mission", sortOrder: 10, enabled: true },
    { id: "nav-about-who", groupId: "about", label: dictionary.org.whoWeAre, kind: "INTERNAL", target: "/about#who-we-are", sortOrder: 20, enabled: true },
    { id: "nav-about-contact", groupId: "about", label: dictionary.org.contact, kind: "ACTION", target: "open-contact", sortOrder: 30, enabled: true },
    { id: "nav-about-team", groupId: "about", label: dictionary.org.team, kind: "INTERNAL", target: "/about#who-we-are", sortOrder: 40, enabled: true },
    { id: "nav-news-latest", groupId: "news", label: dictionary.org.latestNews, kind: "INTERNAL", target: "/news#latest", sortOrder: 10, enabled: true },
    { id: "nav-news-stories", groupId: "news", label: dictionary.org.stories, kind: "INTERNAL", target: "/news#stories", sortOrder: 20, enabled: true },
    { id: "nav-news-publications", groupId: "news", label: dictionary.org.publications, kind: "INTERNAL", target: "/news#publications", sortOrder: 30, enabled: true },
    { id: "nav-news-events", groupId: "news", label: dictionary.org.events, kind: "INTERNAL", target: "/news#events", sortOrder: 40, enabled: true },
    { id: "nav-services-helpdesk", groupId: "services", label: dictionary.org.helpdesk, kind: "INTERNAL", target: "/", sortOrder: 10, enabled: true },
    { id: "nav-services-medical", groupId: "services", label: dictionary.org.medical, kind: "INTERNAL", target: "/visit?intent=health", sortOrder: 20, enabled: true },
    { id: "nav-services-legal", groupId: "services", label: dictionary.org.legal, kind: "INTERNAL", target: "/visit?intent=safety", sortOrder: 30, enabled: true },
    { id: "nav-services-counselor", groupId: "services", label: dictionary.org.counselor, kind: "ACTION", target: "open-chat", sortOrder: 40, enabled: true },
    { id: "nav-services-home", groupId: "services", label: dictionary.nav.homeSupport, kind: "INTERNAL", target: "/visit?intent=home-support", sortOrder: 50, enabled: true },
    { id: "nav-services-emergency", groupId: "services", label: dictionary.nav.emergency, kind: "ACTION", target: "open-emergency", sortOrder: 60, enabled: true },
    { id: "nav-int-campaign", groupId: "international", label: dictionary.org.taiwanCampaign, kind: "INTERNAL", target: "/international#taiwan-migrants-campaign", sortOrder: 10, enabled: true },
    { id: "nav-int-shelters", groupId: "international", label: dictionary.org.womenShelters, kind: "INTERNAL", target: "/international#network-of-women-shelters", sortOrder: 20, enabled: true },
    { id: "nav-int-capacity", groupId: "international", label: dictionary.org.capacityBuilding, kind: "INTERNAL", target: "/international#capacity-building", sortOrder: 30, enabled: true },
    { id: "nav-int-sisters", groupId: "international", label: dictionary.org.sisterOrgs, kind: "EXTERNAL", target: OFFICIAL_SITE, sortOrder: 40, enabled: true },
    { id: "nav-int-network", groupId: "international", label: dictionary.org.network, kind: "INTERNAL", target: "/international#network", sortOrder: 50, enabled: true },
    { id: "nav-support-donate", groupId: "support", label: dictionary.org.donate, kind: "ACTION", target: "email-helpdesk", sortOrder: 10, enabled: true },
    { id: "nav-support-volunteer", groupId: "support", label: dictionary.org.volunteer, kind: "ACTION", target: "register-staff", sortOrder: 20, enabled: true },
    { id: "nav-support-partner", groupId: "support", label: dictionary.org.partner, kind: "INTERNAL", target: "/support#partner", sortOrder: 30, enabled: true },
    { id: "nav-support-share", groupId: "support", label: dictionary.org.share, kind: "EXTERNAL", target: OFFICIAL_SITE, sortOrder: 40, enabled: true },
  ];
}

export const DEFAULT_NAV_ITEMS_EN: NavMenuItemRecord[] = defaultNavItems({
  org: {
    mission: "Our mission",
    whoWeAre: "Who we are",
    contact: "Contact",
    team: "Team",
    latestNews: "Latest news",
    stories: "Stories",
    publications: "Publications",
    events: "Events",
    helpdesk: "Migrant Helpdesk",
    medical: "Medical",
    legal: "Legal",
    counselor: "Counselor",
    taiwanCampaign: "Taiwan Migrants Campaign",
    womenShelters: "Network of Women Shelters",
    capacityBuilding: "Capacity Building",
    sisterOrgs: "Sister organizations",
    network: "Global network",
    donate: "Donate",
    volunteer: "Volunteer",
    partner: "Partner with us",
    share: "Share",
  },
  nav: { homeSupport: "Home support", emergency: "Emergency" },
});

export function orgNav(dictionary: Dictionary, cmsItems?: NavMenuItemRecord[]): OrgNavGroup[] {
  const catalog = defaultNavItems(dictionary);
  const rows = cmsItems?.length ? cmsItems : catalog;
  const labels = new Map(catalog.map((item) => [item.id, item.label]));
  const english = new Map(DEFAULT_NAV_ITEMS_EN.map((item) => [item.id, item.label]));
  const grouped = NAV_GROUP_IDS.map((id) => {
    const items = rows
      .filter((item) => item.groupId === id && item.enabled)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => {
        const customized = item.label !== english.get(item.id);
        return {
          id: item.id,
          href: item.kind === "ACTION" ? navActionHref(item.target) : item.target,
          label: customized ? item.label : (labels.get(item.id) ?? item.label),
          kind: item.kind,
          target: item.target,
        };
      });
    return {
      id,
      href:
        id === "about"
          ? "/about"
          : id === "news"
            ? "/news"
            : id === "services"
              ? "/services"
              : id === "international"
                ? "/international"
                : "/support",
      label:
        id === "about"
          ? dictionary.org.about
          : id === "news"
            ? dictionary.org.news
            : id === "services"
              ? dictionary.org.services
              : id === "international"
                ? dictionary.org.international
                : dictionary.org.support,
      items,
    };
  });
  return grouped;
}
