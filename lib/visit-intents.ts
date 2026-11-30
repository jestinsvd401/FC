import type { DeskKindName } from "@/lib/desk";
import type { Dictionary, Locale } from "@/types/i18n";

export const VISIT_INTENTS = [
  "chat",
  "emergency",
  "check-in",
  "health",
  "safety",
  "community",
  "home-support",
] as const;

export type VisitIntent = (typeof VISIT_INTENTS)[number];

export function isVisitIntent(value: string | null | undefined): value is VisitIntent {
  return VISIT_INTENTS.includes(value as VisitIntent);
}

export function intentFromPath(pathname: string): VisitIntent | null {
  if (pathname.startsWith("/chat")) return "chat";
  if (pathname.startsWith("/emergency")) return "emergency";
  if (pathname.startsWith("/check-in")) return "check-in";
  if (pathname.startsWith("/health")) return "health";
  if (pathname.startsWith("/safety")) return "safety";
  if (pathname.startsWith("/community")) return "community";
  if (pathname.startsWith("/home-support")) return "home-support";
  return null;
}

function withLang(path: string, language: Locale) {
  const [pathname, hash] = path.split("#");
  const joiner = pathname.includes("?") ? "&" : "?";
  const next = `${pathname}${joiner}lang=${encodeURIComponent(language)}`;
  return hash ? `${next}#${hash}` : next;
}

export type VisitChoice = {
  id: string;
  label: (dictionary: Dictionary) => string;
  hint?: (dictionary: Dictionary) => string;
  href: (language: Locale) => string;
  tel?: string;
  chatKind?: DeskKindName;
};

export function visitChoices(intent: VisitIntent): VisitChoice[] {
  switch (intent) {
    case "chat":
      return [
        {
          id: "medical",
          chatKind: "MEDICAL",
          label: (d) => d.visit.medical,
          href: (lang) => `/chat?lang=${encodeURIComponent(lang)}&kind=MEDICAL&intent=chat`,
        },
        {
          id: "legal",
          chatKind: "LEGAL",
          label: (d) => d.visit.legal,
          href: (lang) => `/chat?lang=${encodeURIComponent(lang)}&kind=LEGAL&intent=chat`,
        },
        {
          id: "counselor",
          chatKind: "COUNSELOR",
          label: (d) => d.visit.counselor,
          href: (lang) => `/chat?lang=${encodeURIComponent(lang)}&kind=COUNSELOR&intent=chat`,
        },
      ];
    case "emergency":
      return [
        {
          id: "1955",
          tel: "1955",
          label: (d) => d.visit.hotline1955,
          hint: (d) => d.visit.hotline1955Hint,
          href: () => "tel:1955",
        },
        {
          id: "110",
          tel: "110",
          label: (d) => d.visit.hotline110,
          hint: (d) => d.visit.hotline110Hint,
          href: () => "tel:110",
        },
        {
          id: "119",
          tel: "119",
          label: (d) => d.visit.hotline119,
          hint: (d) => d.visit.hotline119Hint,
          href: () => "tel:119",
        },
        {
          id: "113",
          tel: "113",
          label: (d) => d.visit.hotline113,
          hint: (d) => d.visit.hotline113Hint,
          href: () => "tel:113",
        },
      ];
    case "check-in":
      return [
        {
          id: "mood",
          label: (d) => d.visit.checkMood,
          href: (lang) => withLang("/check-in?intent=check-in#mood", lang),
        },
        {
          id: "breathe",
          label: (d) => d.visit.checkBreathe,
          href: (lang) => withLang("/check-in?intent=check-in#breathe", lang),
        },
        {
          id: "recent",
          label: (d) => d.visit.checkRecent,
          href: (lang) => withLang("/check-in?intent=check-in#recent", lang),
        },
      ];
    case "health":
      return [
        {
          id: "nhi",
          label: (d) => d.visit.healthNhi,
          href: (lang) => withLang("/health?intent=health#nhi", lang),
        },
        {
          id: "clinics",
          label: (d) => d.visit.healthClinics,
          href: (lang) => withLang("/health?intent=health#clinics", lang),
        },
        {
          id: "symptoms",
          label: (d) => d.visit.healthSymptoms,
          href: (lang) => withLang("/health?intent=health#symptoms", lang),
        },
      ];
    case "safety":
      return [
        {
          id: "factory",
          label: (d) => d.visit.safetyFactory,
          href: (lang) => withLang("/safety?industry=factory&intent=safety", lang),
        },
        {
          id: "fishing",
          label: (d) => d.visit.safetyFishing,
          href: (lang) => withLang("/safety?industry=fishing&intent=safety", lang),
        },
        {
          id: "caregiving",
          label: (d) => d.visit.safetyCaregiving,
          href: (lang) => withLang("/safety?industry=caregiving&intent=safety", lang),
        },
      ];
    case "community":
      return [
        {
          id: "circles",
          label: (d) => d.visit.communityCircles,
          href: (lang) => withLang("/community?intent=community#groups", lang),
        },
        {
          id: "meetups",
          label: (d) => d.visit.communityMeetups,
          href: (lang) => withLang("/community?intent=community#events", lang),
        },
      ];
    case "home-support":
      return [
        {
          id: "eldercare",
          label: (d) => d.visit.homeEldercare,
          href: (lang) => withLang("/home-support?topic=eldercare&intent=home-support", lang),
        },
        {
          id: "remittance",
          label: (d) => d.visit.homeRemittance,
          href: (lang) => withLang("/home-support?topic=remittance&intent=home-support", lang),
        },
        {
          id: "government",
          label: (d) => d.visit.homeGovernment,
          href: (lang) => withLang("/home-support?topic=government&intent=home-support", lang),
        },
      ];
  }
}
