export const DESK_KINDS = ["COUNSELOR", "MEDICAL", "LEGAL"] as const;
export type DeskKindName = (typeof DESK_KINDS)[number];

export function isDeskKind(value: string | null | undefined): value is DeskKindName {
  return DESK_KINDS.includes(value as DeskKindName);
}

export function mapDeskKind(value: string | null | undefined): DeskKindName {
  if (value === "DOCTOR" || value === "NURSE" || value === "MEDICAL") return "MEDICAL";
  if (value === "LEGAL") return "LEGAL";
  return "COUNSELOR";
}
