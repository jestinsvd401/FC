"use client";

import { WarpCarousel } from "@/components/ui/warp-carousel";

export function WarpCarouselDemo() {
  return (
    <div className="min-h-[420px] w-full overflow-hidden rounded-2xl border-4 border-zinc-950">
      <WarpCarousel autoplay warp={0.7} background="#09090b" ariaLabel="Warp carousel preview" />
    </div>
  );
}

export default WarpCarouselDemo;
