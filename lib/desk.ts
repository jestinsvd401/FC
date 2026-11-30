export const DESK_KINDS = ["COUNSELOR", "DOCTOR", "NURSE", "LEGAL"] as const;
export type DeskKindName = (typeof DESK_KINDS)[number];

export function isDeskKind(value: string | null | undefined): value is DeskKindName {
  return DESK_KINDS.includes(value as DeskKindName);
}
