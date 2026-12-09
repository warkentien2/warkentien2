/** Run before the first paint so a returning visitor never sees another palette. */
export function InitialAppearance() {
  return (
    <head>
      <script dangerouslySetInnerHTML={{ __html: `(() => {
        const root = document.documentElement;
        root.classList.add('appearance-loading');
        try {
          const saved = localStorage.getItem('portfolio-palette');
          if (['swiss', 'paper', 'cobalt', 'night'].includes(saved)) root.dataset.palette = saved;
        } catch {}
        try {
          if (sessionStorage.getItem('portfolio-progress-note') === 'dismissed') root.dataset.progressNoteDismissed = 'true';
        } catch {}
        // Early keyboard navigation must never be blocked by the loading state.
        document.addEventListener('focusin', () => root.classList.remove('appearance-loading'), { once: true });
        // Keep the page usable if hydration or a font request fails.
        setTimeout(() => root.classList.remove('appearance-loading'), 5000);
      })();` }} />
      <link rel="preload" href="/fonts/syne.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/fonts/hanken-grotesk.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/fonts/jetbrains-mono.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    </head>
  );
}
