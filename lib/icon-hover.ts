/** Lift, shadow, amber border, pointer — apply on icon hosts site-wide.
 * Host lift is frozen while scrolling (`html[data-mh-scrolling]`) so menu icons
 * cannot oscillate under a laptop pointer.
 */
export const iconHoverClass =
  "icon-hover cursor-pointer border-zinc-950 transition duration-150 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-[4px_4px_0_#09090b]";

/** Home live KPI cards: site icon-hover plus scoped datum Lucide/title/body hover. */
export const kpiCardClass = `${iconHoverClass} mh-kpi`;
