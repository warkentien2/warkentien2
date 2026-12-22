"use client";

import { useRef, useState, type ReactNode } from "react";
import { Charts } from "@warkentien2/scroll-chart";
import type { Locale } from "../content/site";

// Illustrative portrait tablet, two equal columns, 24px margins and a 16px gap.
export const compactWidth = (768 - 2 * 24 - 16) / 2;

export function ExpandButton({
  en,
  expanded,
  onClick,
}: {
  en: boolean;
  expanded: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="expand-card" aria-expanded={expanded} onClick={onClick}>
      <svg
        width="12"
        height="12"
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          d={
            expanded
              ? "M1 10h5v5 M10 1v5h5 M1 15l5-5 M10 6l5-5"
              : "M1 10v5h5 M10 1h5v5 M1 15l5-5 M10 6l5-5"
          }
        />
      </svg>{" "}
      {expanded ? (en ? "Compact" : "Recolher") : en ? "Expand" : "Expandir"}
    </button>
  );
}

export function ChartCard({
  locale,
  label,
  children,
}: {
  locale: Locale;
  label: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const width = Charts.useGetWidthOnResize(box);
  return (
    <div className="chart-cardbox" data-expanded={expanded}>
      <div className="lab-head">
        <strong>
          {label} · {width} px
        </strong>
        <ExpandButton
          en={locale === "en"}
          expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        />
      </div>
      <div
        ref={box}
        className="chart-viewport"
        style={{ maxWidth: expanded ? "100%" : compactWidth }}
      >
        {children}
      </div>
    </div>
  );
}
