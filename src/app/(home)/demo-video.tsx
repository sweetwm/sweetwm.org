"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/cn";

type Status = "idle" | "loading" | "playing" | "paused";

// preload="none" keeps the video off the network until the first hover/click,
// so visitors who never interact only download the poster.
export function DemoVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  const play = (): void => {
    const video = ref.current;
    if (!video) return;
    if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
      setStatus("loading");
    }
    // play() rejects with AbortError when pause() interrupts it; that's expected.
    video.play().catch(() => {});
  };

  const pause = (): void => {
    ref.current?.pause();
  };

  return (
    <button
      type="button"
      aria-label="Play Sweets demo"
      // Hover only for mice; touch and keyboard toggle via click so a tap
      // doesn't fire play (pointerenter) and pause (click) back to back.
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onPointerLeave={(e) => e.pointerType === "mouse" && pause()}
      onClick={() => (ref.current?.paused ? play() : pause())}
      className="group relative mt-10 block aspect-video w-full max-w-4xl
        overflow-hidden rounded-3xl border border-fd-border shadow-md
        focus-visible:outline-2 focus-visible:outline-offset-4
        focus-visible:outline-brand-purple"
    >
      <video
        ref={ref}
        src="/demo.mp4"
        poster="/thumb.jpg"
        preload="none"
        muted
        loop
        playsInline
        onPlaying={() => setStatus("playing")}
        onWaiting={() => setStatus("loading")}
        onPause={() => setStatus("paused")}
        className="size-full object-cover"
      />

      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 grid place-items-center",
          "bg-black/20 transition-opacity duration-300",
          status === "playing" && "opacity-0",
        )}
      >
        {status === "loading" ? (
          <span
            className="size-14 animate-spin rounded-full border-4
              border-white/25 border-t-brand-pink border-r-brand-purple"
          />
        ) : (
          <span
            className="grid size-16 place-items-center rounded-full
              bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-md
              transition-transform duration-300 group-hover:scale-110"
          >
            <Play className="size-7 translate-x-0.5 fill-current" />
          </span>
        )}
      </div>
    </button>
  );
}
