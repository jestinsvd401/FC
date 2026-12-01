"use client";

import { ScrollExpandMedia } from "@/components/ui/scroll-expansion-hero";
import {
  DEFAULT_HERO_POSTER,
  DEFAULT_HERO_VIDEO,
  HERO_BODY,
  HERO_BRAND,
  HERO_TITLE,
} from "@/lib/hero";

export function ScrollExpansionHeroDemo() {
  return (
    <ScrollExpandMedia
      mediaType="video"
      mediaSrc={DEFAULT_HERO_VIDEO}
      posterSrc={DEFAULT_HERO_POSTER}
      bgImageSrc={DEFAULT_HERO_POSTER}
      title={HERO_BRAND}
      date={HERO_TITLE}
      centerCopy={HERO_BODY}
      scrollToExpand="Scroll to expand"
    >
      <p className="text-center text-sm font-black text-zinc-950">
        Staff preview of the home scroll-expand hero. Public home uses the same helpdesk video and
        image with live services below.
      </p>
    </ScrollExpandMedia>
  );
}

export default ScrollExpansionHeroDemo;
