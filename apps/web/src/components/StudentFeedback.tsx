"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import type { HomeContent } from "../content/home";
import { studentFeedback } from "../content/studentFeedback";
import { ArrowIcon } from "./ArrowIcon";

type Labels = HomeContent["teaching"]["feedback"];
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function StudentFeedback({ labels }: { labels: Labels }) {
  const [viewport, carousel] = useEmblaCarousel({
    align: "start",
    loop: true,
    slidesToScroll: 3,
    breakpoints: {
      "(max-width: 800px)": { slidesToScroll: 1 },
      [reducedMotion]: { duration: 0 },
    },
  });
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!carousel) return;
    const sync = () => {
      setPage(carousel.selectedScrollSnap());
      setPages(carousel.scrollSnapList().length);
    };
    const stop = () => setPlaying(false);
    const motion = window.matchMedia(reducedMotion);
    setPlaying(!motion.matches);
    motion.addEventListener("change", stop);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(carousel.rootNode());
    carousel.on("select", sync).on("reInit", sync).on("pointerDown", stop);
    sync();
    return () => {
      carousel.off("select", sync).off("reInit", sync).off("pointerDown", stop);
      motion.removeEventListener("change", stop);
      observer.disconnect();
    };
  }, [carousel]);

  const rotating = playing && visible && !hovered;
  useEffect(() => {
    if (!carousel || !rotating) return;
    // Give a full spread of three quotations more reading time than a single slide.
    const timer = window.setTimeout(() => carousel.scrollNext(), pages === 3 ? 18000 : 9000);
    return () => window.clearTimeout(timer);
  }, [carousel, rotating, page, pages]);

  function move(step: number) {
    setPlaying(false);
    if (step < 0) carousel?.scrollPrev();
    else carousel?.scrollNext();
  }

  return (
    <section className="student-feedback" aria-labelledby="feedback-heading"
      onFocus={event => { if (event.target.matches(":focus-visible")) setPlaying(false); }}>
      <div className="feedback-header">
        <h3 id="feedback-heading">{labels.title}</h3>
        {pages > 1 && (
          <div className="feedback-controls">
            <span role="status" aria-live={rotating ? "off" : "polite"}>{page + 1} / {pages}</span>
            <button type="button" className="feedback-play" aria-controls="feedback-track"
              aria-label={playing ? labels.pause : labels.play} onClick={() => setPlaying(!playing)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 2l10 6-10 6z"} />
              </svg>
            </button>
            {[-1, 1].map(step => (
              <button key={step} type="button" aria-label={step < 0 ? labels.previous : labels.next}
                aria-controls="feedback-track" onClick={() => move(step)}>
                <span aria-hidden="true">{step < 0 ? "←" : "→"}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={viewport} id="feedback-track" data-ready={carousel ? "" : undefined}
        role="group" aria-labelledby="feedback-heading" tabIndex={0}
        onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onKeyDown={event => {
          if (!carousel || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}>
        <div className="feedback-slides">
          {studentFeedback.map(({ quote, author }) => (
            <figure key={quote}>
              <blockquote lang="en">
                <span className="quote-mark">“</span>
                <span className="quote-text">{quote}</span>
                <span className="quote-mark">”</span>
              </blockquote>
              <figcaption>{author && <strong>{author} · </strong>}{labels.student}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <a href="/2019/#mentoring">{labels.archive} <ArrowIcon /></a>
    </section>
  );
}
