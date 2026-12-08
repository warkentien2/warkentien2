import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import SpecimenTarantula from './Tarantula';
import Moth from '../Moth';
import './specimen.scss';

// A dedicated document preserves the original React 16 artwork and GSAP runtime.
// Only a same-origin parent can control playback and the three palette colors.
// It cannot inject content, URLs, or arbitrary CSS declarations.
export default function Specimen({ kind }) {
  const [motion, setMotion] = useState({ playing: false, progress: 1 });
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [canvasSize, setCanvasSize] = useState(() => `${window.innerWidth}x${window.innerHeight}`);
  const mothAnchor = useRef({ offsetTop: 1 });
  const playing = motion.playing && !reducedMotion && pageVisible;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    const receiveState = (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const next = event.data;
      if (next?.type === 'portfolio-creature:hello' && next.kind === kind) {
        window.parent.postMessage({ type: 'portfolio-creature:ready', kind }, window.location.origin);
        return;
      }
      if (next?.type === 'portfolio-creature:palette' && next.kind === kind && kind === 'tarantula') {
        const colors = next.colors;
        const tones = ['background', 'body', 'highlight'];
        if (!colors || !tones.every((tone) => typeof colors[tone] === 'string' && CSS.supports('color', colors[tone]))) return;
        tones.forEach((tone) => document.documentElement.style.setProperty(`--specimen-${tone}`, colors[tone]));
        if (['light', 'dark', 'normal'].includes(next.colorScheme)) {
          document.documentElement.style.colorScheme = next.colorScheme;
        }
        window.parent.postMessage({ type: 'portfolio-creature:painted', kind }, window.location.origin);
        return;
      }
      if (!next || next.type !== 'portfolio-creature:state' || next.kind !== kind || typeof next.playing !== 'boolean') return;
      setMotion((previous) => ({
        playing: next.playing,
        progress: next.playing && typeof next.progress === 'number' && Number.isFinite(next.progress)
          ? Math.min(1, Math.max(0, next.progress))
          : previous.progress,
      }));
    };
    preference.addEventListener('change', updatePreference);
    document.addEventListener('visibilitychange', updateVisibility);
    window.addEventListener('message', receiveState);
    window.parent.postMessage({ type: 'portfolio-creature:ready', kind }, window.location.origin);
    return () => {
      preference.removeEventListener('change', updatePreference);
      document.removeEventListener('visibilitychange', updateVisibility);
      window.removeEventListener('message', receiveState);
    };
  }, [kind]);

  useEffect(() => {
    if (kind !== 'tarantula') return;
    // The original leg solver measures widths once. Re-measure after the iframe
    // changes size so those pixel measurements do not distort responsive artwork.
    let resizeTimer;
    const updateSize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => setCanvasSize(`${window.innerWidth}x${window.innerHeight}`), 120);
    };
    window.addEventListener('resize', updateSize);
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', updateSize);
    };
  }, [kind]);

  useEffect(() => {
    // This isolated document contains only one creature. Pausing the root timeline
    // also catches the legacy callback-created leg tweens, not just their parent.
    gsap.globalTimeline.paused(!playing);
    document.documentElement.dataset.creatureMotion = playing ? 'playing' : 'paused';
    return () => { gsap.globalTimeline.paused(false); };
  }, [playing]);

  const progress = reducedMotion ? 1 : motion.progress;
  return (
    <main className={`specimen-canvas specimen-canvas--${kind}`} aria-label={`${kind === 'moth' ? 'Moth' : 'Tarantula'} built with HTML and CSS`}>
      {kind === 'tarantula' ? <SpecimenTarantula key={`${canvasSize}-${reducedMotion}`} reducedMotion={reducedMotion} /> : (
        <Moth
          bottomAnchorSection={mothAnchor}
          windowSize={{ width: 1, height: 1 }}
          // Map the parent's scroll progress to the original wing-opening formula.
          scrollTop={1 / 6 + progress / 2}
        />
      )}
    </main>
  );
}
