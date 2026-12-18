"use client";

import { useEffect, useRef, useState } from "react";
import type { HomeContent } from "../content/home";
import { ArrowIcon } from "./ArrowIcon";
import { studentFeedback } from "../content/studentFeedback";

type Labels = HomeContent["teaching"]["feedback"];

export function StudentFeedback({ labels }: { labels: Labels }) {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);

  useEffect(() => {
    const element = track.current!;
    // Read the actual snap geometry so swipes, zoom and breakpoints stay in sync.
    function sync() {
      if (!element.clientWidth) return;
      setPages(Math.round(element.scrollWidth / element.clientWidth));
      setPage(Math.round(element.scrollLeft / element.clientWidth));
    }
    const observer = new ResizeObserver(sync);
    observer.observe(element);
    element.addEventListener("scroll", sync);
    sync();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", sync);
    };
  }, []);

  function move(step: number) {
    const element = track.current!;
    element.scrollTo({ left: ((page + step + pages) % pages) * element.clientWidth });
  }

  return (
    <section className="student-feedback" aria-labelledby="feedback-heading">
      <div className="feedback-header">
        <h3 id="feedback-heading">{labels.title}</h3>
        {pages > 1 && (
          <div className="feedback-controls">
            <span role="status" aria-atomic="true">{page + 1} / {pages}</span>
            {[-1, 1].map(step => (
              <button key={step} type="button" aria-label={step < 0 ? labels.previous : labels.next}
                aria-controls="feedback-track" onClick={() => move(step)}>
                <span aria-hidden="true">{step < 0 ? "←" : "→"}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={track} id="feedback-track" role="group" aria-labelledby="feedback-heading" tabIndex={0}
        onKeyDown={event => {
          if (!pages || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}>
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
      <a href="/2019/#mentoring">{labels.archive} <ArrowIcon /></a>
    </section>
  );
}
