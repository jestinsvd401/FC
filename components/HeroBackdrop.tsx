"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function HeroBackdrop({ src, kind }: { src: string | null; kind: "image" | "video" | null }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || kind !== "video" || !src) return;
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
  }, [kind, src]);

  if (kind === "video" && src) {
    return (
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src={src}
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

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
    );
  }

  return (
    <Image
      src="/hero-helpdesk.jpg"
      alt=""
      fill
      priority
      sizes="(max-width: 768px) 100vw, 768px"
      className="object-cover"
    />
  );
}
