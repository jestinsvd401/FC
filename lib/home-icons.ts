import type { DashboardCardProps } from "@/components/DashboardCard";

export const HOME_ICON_KEYS = [
  "emergency",
  "chat",
  "check-in",
  "health",
  "safety",
  "community",
  "home-support",
  "staff",
] as const;

export type HomeIconKey = (typeof HOME_ICON_KEYS)[number];

export type HomeIconRecord = {
  id: string;
  iconKey: HomeIconKey;
  enabled: boolean;
  href: string;
  labelOverride: string;
  hintOverride: string;
  sortOrder: number;
};

export const DEFAULT_HOME_ICONS: Omit<HomeIconRecord, "id">[] = [
  { iconKey: "emergency", enabled: true, href: "/visit?intent=emergency", labelOverride: "", hintOverride: "", sortOrder: 10 },
  { iconKey: "chat", enabled: true, href: "/visit?intent=chat", labelOverride: "", hintOverride: "", sortOrder: 20 },
  { iconKey: "check-in", enabled: true, href: "/visit?intent=check-in", labelOverride: "", hintOverride: "", sortOrder: 30 },
  { iconKey: "health", enabled: true, href: "/visit?intent=health", labelOverride: "", hintOverride: "", sortOrder: 40 },
  { iconKey: "safety", enabled: true, href: "/visit?intent=safety", labelOverride: "", hintOverride: "", sortOrder: 50 },
  { iconKey: "community", enabled: true, href: "/visit?intent=community", labelOverride: "", hintOverride: "", sortOrder: 60 },
  { iconKey: "home-support", enabled: true, href: "/visit?intent=home-support", labelOverride: "", hintOverride: "", sortOrder: 70 },
  { iconKey: "staff", enabled: true, href: "/staff", labelOverride: "", hintOverride: "", sortOrder: 80 },
];

export function isHomeIconKey(value: string): value is HomeIconKey {
  return HOME_ICON_KEYS.includes(value as HomeIconKey);
}

export function iconTone(key: HomeIconKey): DashboardCardProps["tone"] {
  const map: Record<HomeIconKey, DashboardCardProps["tone"]> = {
    emergency: "emergency",
    chat: "chat",
    "check-in": "check",
    health: "health",
    safety: "safety",
    community: "community",
    "home-support": "home",
    staff: "staff",
  };
  return map[key];
}
