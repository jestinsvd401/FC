"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";

export interface ScrollExpandMediaProps {
  mediaType?: "video" | "image";
  mediaSrc: string;
  posterSrc?: string;
  bgImageSrc: string;
  title?: string;
  date?: string;
  centerCopy?: string;
  scrollToExpand?: string;
  textBlend?: boolean;
  children?: ReactNode;
}

function isLocalSrc(src: string) {
  return src.startsWith("/") && !src.startsWith("//");
}

function CoverImage({
  src,
  alt,
  className,
  width,
  height,
  priority,
}: {
  src: string;
  alt: string;
  className: string;
  width: number;
  height: number;
  priority?: boolean;
}) {
  if (isLocalSrc(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        priority={priority}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  );
}

function youtubeEmbed(src: string) {
  if (src.includes("embed")) {
    return `${src}${src.includes("?") ? "&" : "?"}autoplay=1&mute=1&loop=1&controls=0&showinfo=0&rel=0&disablekb=1&modestbranding=1`;
  }
  const id = src.split("v=")[1]?.split("&")[0] ?? "";
  return `${src.replace("watch?v=", "embed/")}?autoplay=1&mute=1&loop=1&controls=0&showinfo=0&rel=0&disablekb=1&modestbranding=1&playlist=${id}`;
}

export function ScrollExpandMedia({
  mediaType = "video",
  mediaSrc,
  posterSrc,
  bgImageSrc,
  title,
  date,
  centerCopy,
  scrollToExpand,
  textBlend,
  children,
}: ScrollExpandMediaProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [mediaFullyExpanded, setMediaFullyExpanded] = useState(false);
  const [isMobileState, setIsMobileState] = useState(false);

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const expandedRef = useRef(false);
  const touchStartY = useRef(0);

  const applyProgress = useCallback((next: number) => {
    const clamped = Math.min(Math.max(next, 0), 1);
    progressRef.current = clamped;
    setScrollProgress(clamped);
    if (clamped >= 1) {
      expandedRef.current = true;
      setMediaFullyExpanded(true);
      setShowContent(true);
    } else {
      expandedRef.current = false;
      setMediaFullyExpanded(false);
      if (clamped < 0.75) setShowContent(false);
    }
  }, []);

  const skipToExpanded = useCallback(() => {
    applyProgress(1);
  }, [applyProgress]);

  useEffect(() => {
    progressRef.current = 0;
    expandedRef.current = false;
    setScrollProgress(0);
    setShowContent(false);
    setMediaFullyExpanded(false);
  }, [mediaType, mediaSrc]);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const handleWheel = (event: WheelEvent) => {
      if (expandedRef.current) {
        if (event.deltaY < 0 && window.scrollY <= 5) {
          event.preventDefault();
          applyProgress(Math.max(progressRef.current - 0.12, 0.6));
        }
        return;
      }
      event.preventDefault();
      applyProgress(progressRef.current + event.deltaY * 0.0014);
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartY.current = event.touches[0]?.clientY ?? 0;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touchY = event.touches[0]?.clientY ?? 0;
      const deltaY = touchStartY.current - touchY;
      if (expandedRef.current) {
        if (deltaY < -20 && window.scrollY <= 5) {
          event.preventDefault();
          applyProgress(Math.max(progressRef.current - 0.18, 0.55));
        }
        return;
      }
      event.preventDefault();
      const factor = deltaY < 0 ? 0.012 : 0.009;
      applyProgress(progressRef.current + deltaY * factor);
      touchStartY.current = touchY;
    };

    const handleTouchEnd = () => {
      touchStartY.current = 0;
    };

    const handleWindowScroll = () => {
      if (!expandedRef.current) window.scrollTo(0, 0);
    };

    root.addEventListener("wheel", handleWheel, { passive: false });
    root.addEventListener("touchstart", handleTouchStart, { passive: true });
    root.addEventListener("touchmove", handleTouchMove, { passive: false });
    root.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("scroll", handleWindowScroll, { passive: true });

    return () => {
      root.removeEventListener("wheel", handleWheel);
      root.removeEventListener("touchstart", handleTouchStart);
      root.removeEventListener("touchmove", handleTouchMove);
      root.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("scroll", handleWindowScroll);
    };
  }, [applyProgress]);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobileState(window.innerWidth < 768);
    };
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const mediaWidth = 420 + scrollProgress * (isMobileState ? 80 : 200);
  const mediaHeight = 360 + scrollProgress * (isMobileState ? 70 : 120);
  const textTranslateX = scrollProgress * (isMobileState ? 80 : 70);
  const firstWord = title ? title.split(" ")[0] : "";
  const restOfTitle = title ? title.split(" ").slice(1).join(" ") : "";

  return (
    <div ref={sectionRef} className="overflow-x-hidden transition-colors duration-700 ease-in-out">
      <section className="relative flex min-h-[26rem] flex-col items-center justify-start sm:min-h-[32rem]">
        <div className="relative flex min-h-[26rem] w-full flex-col items-center sm:min-h-[32rem]">
          <motion.div
            className="absolute inset-0 z-0 h-full overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 - scrollProgress * 0.2 }}
            transition={{ duration: 0.1 }}
          >
            <CoverImage
              src={bgImageSrc}
              alt=""
              width={1920}
              height={1080}
              className="h-full w-full object-cover object-center"
              priority
            />
            <div className="absolute inset-0 bg-zinc-950/25" />
          </motion.div>

          <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-start">
            <div className="relative flex min-h-[26rem] w-full flex-col items-center justify-center py-6 sm:min-h-[32rem]">
              <div
                className="absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 rounded-2xl"
                style={{
                  width: `${mediaWidth}px`,
                  height: `${mediaHeight}px`,
                  maxWidth: "min(36rem, 90vw)",
                  maxHeight: "52vh",
                  boxShadow: "0px 0px 32px rgba(0, 0, 0, 0.28)",
                }}
              >
                {mediaType === "video" ? (
                  mediaSrc.includes("youtube.com") ? (
                    <div className="pointer-events-none relative h-full w-full">
                      <iframe
                        width="100%"
                        height="100%"
                        src={youtubeEmbed(mediaSrc)}
                        className="h-full w-full rounded-xl"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={title || "Hero video"}
                      />
                      <motion.div
                        className="absolute inset-0 rounded-xl bg-zinc-950/30"
                        initial={{ opacity: 0.7 }}
                        animate={{ opacity: 0.5 - scrollProgress * 0.3 }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  ) : (
                    <div className="pointer-events-none relative h-full w-full">
                      <video
                        src={mediaSrc}
                        poster={posterSrc}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        className="h-full w-full rounded-xl object-cover"
                        controls={false}
                        disablePictureInPicture
                        disableRemotePlayback
                      />
                      <motion.div
                        className="absolute inset-0 rounded-xl bg-zinc-950/30"
                        initial={{ opacity: 0.7 }}
                        animate={{ opacity: 0.5 - scrollProgress * 0.3 }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  )
                ) : (
                  <div className="relative h-full w-full">
                    <CoverImage
                      src={mediaSrc}
                      alt={title || ""}
                      width={1280}
                      height={720}
                      className="h-full w-full rounded-xl object-cover"
                    />
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-zinc-950/50"
                      initial={{ opacity: 0.7 }}
                      animate={{ opacity: 0.7 - scrollProgress * 0.3 }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                )}

                <div className="relative z-10 mt-3 flex flex-col items-center text-center">
                  {scrollToExpand ? (
                    <p
                      className="px-2 text-center text-xs font-bold text-amber-200"
                      style={{ transform: `translateX(${textTranslateX}vw)` }}
                    >
                      {scrollToExpand}
                    </p>
                  ) : null}
                </div>
              </div>

              <div
                className={`pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-between px-4 text-center ${
                  textBlend ? "mix-blend-difference" : "mix-blend-normal"
                }`}
              >
                <motion.p
                  className="text-lg font-black text-amber-300 sm:text-xl"
                  style={{ transform: `translateX(-${textTranslateX}vw)` }}
                >
                  {firstWord}
                </motion.p>
                <motion.p
                  className="text-lg font-black text-amber-300 sm:text-xl"
                  style={{ transform: `translateX(${textTranslateX}vw)` }}
                >
                  {restOfTitle}
                </motion.p>
              </div>

              <div className="relative z-20 mx-3 w-full max-w-xl rounded-2xl border-4 border-zinc-950 bg-gradient-to-br from-amber-300 via-orange-400 to-rose-500 px-3 py-3 text-center shadow-[4px_4px_0_#09090b] sm:px-5 sm:py-4">
                {date ? (
                  <h1 className="text-2xl font-black leading-tight tracking-tight text-zinc-950 sm:text-3xl">
                    {date}
                  </h1>
                ) : null}
                {centerCopy ? (
                  <p className="mt-2 text-sm font-black leading-snug text-white [text-shadow:0_1px_0_#09090b,1px_1px_0_#09090b] sm:text-base">
                    {centerCopy}
                  </p>
                ) : null}
              </div>

              {mediaFullyExpanded ? null : (
                <button
                  type="button"
                  onClick={skipToExpanded}
                  className="relative z-30 mt-4 min-h-11 rounded-xl border-4 border-zinc-950 bg-amber-300 px-4 text-sm font-black text-zinc-950"
                >
                  Continue
                </button>
              )}
            </div>

            <motion.section
              className={`flex w-full flex-col px-3 sm:px-4 md:px-8 ${
                showContent ? "py-8" : "pointer-events-none max-h-0 overflow-hidden py-0"
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: showContent ? 1 : 0 }}
              transition={{ duration: 0.7 }}
              aria-hidden={!showContent}
            >
              {children}
            </motion.section>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ScrollExpandMedia;
