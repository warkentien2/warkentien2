/** A font-independent directional cue; the adjacent link text carries its name. */
export function ArrowIcon({ direction = "out" }: { direction?: "out" | "down" }) {
  return (
    <svg className="link-arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={direction === "down" ? "M8 2v12M3 9l5 5 5-5" : "M4 12l8-8M4 4h8v8"} />
    </svg>
  );
}
