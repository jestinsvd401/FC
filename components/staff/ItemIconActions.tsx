"use client";

import { Pencil, Trash2 } from "lucide-react";
import { iconHoverClass } from "@/lib/icon-hover";

export function ItemIconActions({
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: {
  editLabel: string;
  deleteLabel: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <button
        type="button"
        data-action="edit"
        aria-label={editLabel}
        title={editLabel}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border-4 bg-white px-3 text-sm font-black text-zinc-950 ${iconHoverClass}`}
        onClick={onEdit}
      >
        <Pencil className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
        <span>{editLabel}</span>
      </button>
      <button
        type="button"
        data-action="delete"
        aria-label={deleteLabel}
        title={deleteLabel}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border-4 bg-red-700 px-3 text-sm font-black text-white hover:bg-red-600 ${iconHoverClass}`}
        onClick={onDelete}
      >
        <Trash2 className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
        <span>{deleteLabel}</span>
      </button>
    </div>
  );
}
