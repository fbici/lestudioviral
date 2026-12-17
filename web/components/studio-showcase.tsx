"use client";

import { useEffect, useRef, useState } from "react";
import { ClockworkLens } from "./visuals/clockwork-lens";
import type { Locale } from "../lib/i18n";

// This sequence belongs only to the Studio hero. The shared mechanism is unchanged.
export function StudioShowcase({ locale = "fr" }: { locale?: Locale }) {
  const en = locale === "en";
  const [slide, setSlide] = useState<"mechanism" | "video">("mechanism");
  const [paused, setPaused] = useState(true);
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(false);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const running = !paused && visible && inView;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setPaused(motion.matches);
    preference();
    motion.addEventListener("change", preference);
    const visibility = () => setVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(
      (entries) => {
        // Rapid scroll/resize can batch an exit and a re-entry together.
        // Keep the latest observation, never the first stale record.
        const entry = entries[entries.length - 1];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    if (root.current) observer.observe(root.current);
    return () => {
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!running || slide !== "mechanism" || failed) return;
    const timer = window.setTimeout(() => {
      setRequested(true);
      setReady((video.current?.readyState ?? 0) >= 2);
      setSlide("video");
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [running, slide, failed]);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (slide !== "video" || !running) {
      node.pause();
      if (slide !== "video") node.currentTime = 0;
      return;
    }
    let cancelled = false;
    node.muted = true;
    node.play().catch(() => {
      // Autoplay restrictions must never leave a blank hero or an unhandled rejection.
      if (!cancelled) {
        setPaused(true);
      }
    });
    return () => {
      cancelled = true;
      node.pause();
    };
  }, [slide, running, requested]);

  function select(next: "mechanism" | "video") {
    if (next === "video") {
      setRequested(true);
      setReady((video.current?.readyState ?? 0) >= 2);
    }
    setSlide(next);
  }

  const showingVideo = slide === "video" && ready && !failed;
  return (
    <div
      ref={root}
      className="creative-hero__visual studio-showcase"
      data-slide={showingVideo ? "video" : "mechanism"}
      data-paused={!running}
      role="group"
      aria-label={
        en
          ? "Studio animation: mechanism and logo"
          : "Animation du Studio : mécanisme et logo"
      }
    >
      <div className="studio-showcase__stage" aria-hidden="true">
        <div
          className={`studio-showcase__scene studio-showcase__mechanism${showingVideo ? "" : " is-current"}`}
        >
          <ClockworkLens locale={locale} />
        </div>
        <div
          className={`studio-showcase__scene studio-showcase__film${showingVideo ? " is-current" : ""}`}
        >
          <video
            ref={video}
            src={
              requested && !failed
                ? "/images/logo-reveal_b03a1ecf.mp4"
                : undefined
            }
            poster="/images/studio-logo-poster.jpg"
            muted
            playsInline
            disableRemotePlayback
            disablePictureInPicture
            preload={requested ? "auto" : "none"}
            tabIndex={-1}
            onLoadedData={() => setReady(true)}
            onCanPlay={() => setReady(true)}
            onEnded={() => setSlide("mechanism")}
            onError={() => {
              setFailed(true);
              setSlide("mechanism");
            }}
          />
        </div>
      </div>
      <div className="studio-showcase__controls">
        <button
          type="button"
          aria-label={en ? "Show the mechanism" : "Afficher le mécanisme"}
          aria-pressed={slide === "mechanism"}
          onClick={() => select("mechanism")}
        >
          <span aria-hidden="true">01</span>
        </button>
        <span className="studio-showcase__line" aria-hidden="true" />
        <button
          type="button"
          aria-label={
            en ? "Show the logo animation" : "Afficher l’animation du logo"
          }
          aria-pressed={slide === "video"}
          disabled={failed}
          onClick={() => select("video")}
        >
          <span aria-hidden="true">02</span>
        </button>
        <button
          type="button"
          className="studio-showcase__pause"
          aria-label={
            paused
              ? en
                ? "Play animations"
                : "Lire les animations"
              : en
                ? "Pause animations"
                : "Mettre les animations en pause"
          }
          onClick={() => setPaused((value) => !value)}
        >
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
        </button>
      </div>
    </div>
  );
}
