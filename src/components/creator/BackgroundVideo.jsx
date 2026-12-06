import { useEffect, useState } from "react";
import { useAppearance } from "@/lib/appearance";

const VIDEO_SRC = "https://media.base44.com/videos/public/6b039f3a0f99a4d018d05036/a17b37ae9_Glass_Background.mp4";
const POSTER_SRC = "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/6b058bab3_generated_image.png";

/**
 * Full-bleed muted, looping background video with a poster fallback.
 * Respects prefers-reduced-motion by showing the poster only, and the
 * "Reduce motion & plain background" setting by showing a plain white page.
 */
export default function BackgroundVideo({ overlay = "default" }) {
  const { reduceMotion } = useAppearance();
  const [systemReduced, setSystemReduced] = useState(false);
  const [canPlay, setCanPlay] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReduced(query.matches);
    const handler = (event) => setSystemReduced(event.matches);
    query.addEventListener?.("change", handler);
    return () => query.removeEventListener?.("change", handler);
  }, []);

  if (reduceMotion) {
    return <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-white" />;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07070a]">
      <img
        src={POSTER_SRC}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-105 object-cover opacity-80"
      />
      {!systemReduced && (
        <video
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            canPlay ? "opacity-100" : "opacity-0"
          }`}
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setCanPlay(true)}
        />
      )}
      <div
        className={
          overlay === "light"
            ? "absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/70"
            : "absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90"
        }
      />
      <div className="absolute inset-0 bg-[radial-gradient(130%_80%_at_50%_0%,rgba(235,201,160,0.14),transparent_62%)]" />
    </div>
  );
}