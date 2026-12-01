"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_HERO_VIDEO } from "@/lib/hero";

export function HeroBackdrop({ src, kind }: { src: string | null; kind: "image" | "video" | null }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoSrc = kind === "video" && src ? src : DEFAULT_HERO_VIDEO;
  const showImage = kind === "image" && Boolean(src);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || showImage) return;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("playsinline", "true");
    const play = () => {
      void video.play().catch(() => undefined);
    };
    play();
    video.addEventListener("canplay", play);
    video.addEventListener("loadeddata", play);
    return () => {
      video.removeEventListener("canplay", play);
      video.removeEventListener("loadeddata", play);
    };
  }, [showImage, videoSrc]);

  if (showImage && src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
    );
  }

  return (
    <video
      ref={videoRef}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      src={videoSrc}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      controls={false}
    />
  );
}
