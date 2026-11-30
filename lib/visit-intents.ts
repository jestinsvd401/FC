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
          href: (lang) => `/chat?lang=${encodeURIComponent(lang)}&kind=MEDICAL`,
        },
        {
          id: "legal",
          chatKind: "LEGAL",
          label: (d) => d.visit.legal,
          href: (lang) => `/chat?lang=${encodeURIComponent(lang)}&kind=LEGAL`,
        },
        {
          id: "counselor",
          chatKind: "COUNSELOR",
          label: (d) => d.visit.counselor,
          href: (lang) => `/chat?lang=${encodeURIComponent(lang)}&kind=COUNSELOR`,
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
          href: () => "/check-in#mood",
        },
        {
          id: "breathe",
          label: (d) => d.visit.checkBreathe,
          href: () => "/check-in#breathe",
        },
        {
          id: "recent",
          label: (d) => d.visit.checkRecent,
          href: () => "/check-in#recent",
        },
      ];
    case "health":
      return [
        {
          id: "nhi",
          label: (d) => d.visit.healthNhi,
          href: () => "/health#nhi",
        },
        {
          id: "clinics",
          label: (d) => d.visit.healthClinics,
          href: () => "/health#clinics",
        },
        {
          id: "symptoms",
          label: (d) => d.visit.healthSymptoms,
          href: () => "/health#symptoms",
        },
      ];
    case "safety":
      return [
        {
          id: "factory",
          label: (d) => d.visit.safetyFactory,
          href: () => "/safety?industry=factory",
        },
        {
          id: "fishing",
          label: (d) => d.visit.safetyFishing,
          href: () => "/safety?industry=fishing",
        },
        {
          id: "caregiving",
          label: (d) => d.visit.safetyCaregiving,
          href: () => "/safety?industry=caregiving",
        },
      ];
    case "community":
      return [
        {
          id: "circles",
          label: (d) => d.visit.communityCircles,
          href: () => "/community#groups",
        },
        {
          id: "meetups",
          label: (d) => d.visit.communityMeetups,
          href: () => "/community#events",
        },
      ];
    case "home-support":
      return [
        {
          id: "eldercare",
          label: (d) => d.visit.homeEldercare,
          href: () => "/home-support?topic=eldercare",
        },
        {
          id: "remittance",
          label: (d) => d.visit.homeRemittance,
          href: () => "/home-support?topic=remittance",
        },
        {
          id: "government",
          label: (d) => d.visit.homeGovernment,
          href: () => "/home-support?topic=government",
        },
      ];
  }
}
