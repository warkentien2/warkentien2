"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "../content/site";
import { usePreferences } from "./Preferences";
import styles from "./CreatureSpecimen.module.css";

export type CreatureKind = "tarantula" | "moth";

type CreatureSpecimenProps = {
  kind: CreatureKind;
  locale?: Locale;
  className?: string;
  /** Load the above-the-fold specimen immediately; lower specimens stay lazy. */
  eager?: boolean;
  decorative?: boolean;
  paused?: boolean;
  showControls?: boolean;
  caption?: string | null;
};

const labels = {
  en: {
    tarantula: "Tarantula", moth: "Moth", study: "Original 2019 study",
    title: "original HTML and CSS animation study", reduced: "Reduced motion",
    paused: "Animation paused", play: "Play animation", pause: "Pause animation",
    playLabel: "Play {name} animation", pauseLabel: "Pause {name} animation",
  },
  "pt-BR": {
    tarantula: "Tarântula", moth: "Mariposa", study: "Estudo original de 2019",
    title: "estudo original de animação com HTML e CSS", reduced: "Movimento reduzido",
    paused: "Animação pausada", play: "Reproduzir animação", pause: "Pausar animação",
    playLabel: "Reproduzir animação da {name}", pauseLabel: "Pausar animação da {name}",
  },
} satisfies Record<Locale, Record<string, string>>;

/** The artwork keeps its React 16 runtime; the modern page controls playback and palette. */
export function CreatureSpecimen({
  kind,
  locale = "en",
  className = "",
  eager = false,
  decorative = false,
  paused = false,
  showControls = true,
  caption,
}: CreatureSpecimenProps) {
  const container = useRef<HTMLElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const { palette } = usePreferences();
  const [readyRevision, setReadyRevision] = useState(0);
  const [painted, setPainted] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [progress, setProgress] = useState(1);
  const ready = readyRevision > 0;
  const playing = ready && inView && pageVisible && !reducedMotion && !paused && !userPaused;
  const t = labels[locale];
  const name = t[kind];
  const description = caption === undefined
    ? `${kind === "tarantula" ? "HTML + CSS + GSAP" : "HTML + CSS"} · ${t.study}`
    : caption;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    const receiveReady = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== iframe.current?.contentWindow) return;
      if (event.data?.type === "portfolio-creature:ready" && event.data.kind === kind) setReadyRevision(revision => revision + 1);
      if (event.data?.type === "portfolio-creature:painted" && event.data.kind === kind) setPainted(true);
    };
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("message", receiveReady);
    iframe.current?.contentWindow?.postMessage({ type: "portfolio-creature:hello", kind }, window.location.origin);
    return () => {
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
      window.removeEventListener("message", receiveReady);
    };
  }, [kind]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (kind !== "moth" || !inView || reducedMotion || paused || userPaused) return;
    let frame = 0;
    const updateProgress = () => {
      const bounds = container.current?.getBoundingClientRect();
      if (bounds) setProgress(Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height))));
      frame = 0;
    };
    const requestProgress = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", requestProgress, { passive: true });
    window.addEventListener("resize", requestProgress);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestProgress);
      window.removeEventListener("resize", requestProgress);
    };
  }, [kind, inView, reducedMotion, paused, userPaused]);

  useEffect(() => {
    iframe.current?.contentWindow?.postMessage({ type: "portfolio-creature:state", kind, playing, progress }, window.location.origin);
  }, [kind, playing, progress, readyRevision]);

  useEffect(() => {
    if (kind !== "tarantula" || !container.current || !ready) return;
    const style = getComputedStyle(container.current);
    const colors = {
      background: style.getPropertyValue("--creature-background").trim(),
      body: style.getPropertyValue("--creature-body").trim(),
      highlight: style.getPropertyValue("--creature-highlight").trim(),
    };
    // Match the iframe's scheme as well as its colors: mismatched UA canvases
    // can paint an opaque rectangle even when both CSS backgrounds are clear.
    if (iframe.current) iframe.current.style.colorScheme = style.colorScheme;
    iframe.current?.contentWindow?.postMessage({
      type: "portfolio-creature:palette", kind, colors, colorScheme: style.colorScheme,
    }, window.location.origin);
  }, [kind, palette, ready, readyRevision]);

  return (
    <figure ref={container} className={`${styles.specimen} ${className}`} data-creature={kind} data-playing={playing}>
      <div className={styles.canvas}>
        <iframe
          ref={iframe}
          className={styles.frame}
          style={{ visibility: (kind === "moth" ? ready : painted) ? "visible" : "hidden" }}
          src={`/2019/?specimen=${kind}`}
          title={`${name} — ${t.title}`}
          loading={eager ? "eager" : "lazy"}
          onLoad={() => {
            setPainted(false);
            iframe.current?.contentWindow?.postMessage({ type: "portfolio-creature:hello", kind }, window.location.origin);
          }}
          tabIndex={-1}
          aria-hidden={decorative || undefined}
        />
      </div>
      {(description || showControls) && (
        <figcaption className={styles.caption}>
          {description && <span>{description}</span>}
          {showControls && (reducedMotion || paused ? (
            <span className={styles.motionStatus}>{reducedMotion ? t.reduced : t.paused}</span>
          ) : (
            <button type="button" className={styles.control} onClick={() => setUserPaused(!userPaused)} aria-pressed={userPaused} aria-label={(userPaused ? t.playLabel : t.pauseLabel).replace("{name}", name.toLocaleLowerCase(locale))}>
              {userPaused ? t.play : t.pause}
            </button>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
