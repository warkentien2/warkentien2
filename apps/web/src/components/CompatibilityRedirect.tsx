"use client";

import { useEffect } from "react";

/** Static-host fallback; no production redirect server is required. */
export function CompatibilityRedirect({ destination }: { destination: string }) {
  useEffect(() => {
    window.location.replace(`${destination}${window.location.search}${window.location.hash}`);
  }, [destination]);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `window.location.replace(${JSON.stringify(destination)} + window.location.search + window.location.hash);` }} />
      <noscript><meta httpEquiv="refresh" content={`0;url=${destination}`} /></noscript>
      <main>
        <h1>Philip’s portfolio has moved.</h1>
        <p><a href={destination}>Continue to the portfolio</a></p>
      </main>
    </>
  );
}
