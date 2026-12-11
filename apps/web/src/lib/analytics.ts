export const analyticsPreferenceKey = "portfolio-analytics-disabled";
export const analyticsPreferenceEvent = "portfolio:analytics-preference";

export function analyticsEndpoint(settings: unknown): string {
  if (!settings || typeof settings !== "object") return "";
  const { endpoint, aggregateOnlyConfirmed } = settings as Record<string, unknown>;
  return aggregateOnlyConfirmed === true && typeof endpoint === "string" &&
    /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.goatcounter\.com\/count$/.test(endpoint) ? endpoint : "";
}

let configuration: Promise<string> | undefined;
export function configuredAnalyticsEndpoint(): Promise<string> {
  // One small same-origin static file per document; failure leaves analytics off.
  return configuration ??= Promise.resolve().then(() => fetch("/analytics.json", { credentials: "omit", referrerPolicy: "no-referrer", mode: "same-origin", cache: "no-store" }))
    .then(response => response.ok ? response.json() : null)
    .then(analyticsEndpoint).catch(() => "");
}

const events = new Set([
  "card-systems", "card-data", "card-impossible", "card-performance", "card-architecture", "card-exploration",
  "link-selected-work", "link-career", "link-articles", "link-teaching", "link-contact", "link-archive", "link-workbench",
  "link-racer", "link-racer-article", "link-geckos", "link-geckos-article", "link-github",
  "resume-options", "link-resume-email", "link-linkedin", "link-email", "link-private-walkthrough",
  "page-bottom",
]);

// Finite public routes: no arbitrary paths, private pages, query strings or fragments.
export function analyticsPage(pathname: string): string | null {
  if (pathname === "/" || pathname === "/en/") return "/";
  if (/^\/(en|pt-BR)\/(?:about\/|journal\/|workbench\/|work\/(?:design-systems\/|frontend-performance\/|data-visualization\/|creative-engineering\/)?)?$/.test(pathname)) return pathname;
  return null;
}

type PrivacyNavigator = Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
export function browserRequestsPrivacy(): boolean {
  const n = navigator as PrivacyNavigator;
  const w = window as Window & { doNotTrack?: string };
  return n.globalPrivacyControl === true || [n.doNotTrack, n.msDoNotTrack, w.doNotTrack].some(value => value === "1" || value === "yes");
}

export function analyticsExcluded(): boolean {
  try { return browserRequestsPrivacy() || localStorage.getItem(analyticsPreferenceKey) === "1"; }
  catch { return true; } // If a preference cannot be read, do not count the visit.
}

let excludedInMemory = false;
export function excludeAnalytics(excluded: boolean): void {
  excludedInMemory = excluded;
  try {
    if (excluded) localStorage.setItem(analyticsPreferenceKey, "1");
    else localStorage.removeItem(analyticsPreferenceKey);
  } catch { /* The current tab still respects the choice. */ }
  window.dispatchEvent(new Event(analyticsPreferenceEvent));
}

export function isAnalyticsExcluded(): boolean {
  return excludedInMemory || analyticsExcluded();
}

// Only in-memory deduplication, reset by a document reload. No visitor/session ID.
const sent = new Set<string>();
const requestLimit = 40;

export function startAnalytics(endpoint: string, pathname: string): () => void {
  const page = analyticsPage(pathname);
  if (!analyticsEndpoint({ endpoint, aggregateOnlyConfirmed: true }) || !page ||
      !["warkentien2.com", "www.warkentien2.com"].includes(location.hostname) ||
      location.protocol !== "https:" || window.top !== window.self) return () => {};

  let active = true;
  let frame = 0;
  let scrolled = false;
  function count(event?: string): boolean {
    const key = `${page}:${event ?? "pageview"}`;
    if (!active || document.visibilityState !== "visible" || isAnalyticsExcluded() ||
        analyticsPage(location.pathname) !== page || sent.has(key) || sent.size >= requestLimit ||
        (event !== undefined && !events.has(event))) return false;
    sent.add(key);
    const url = new URL(endpoint);
    url.searchParams.set("p", event ?? page!);
    if (event) url.searchParams.set("e", "true");
    // No destination URLs, referrer, device dimensions, IDs, custom fields or cookies.
    try {
      void fetch(url, { method: "GET", mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", keepalive: true })
        .catch(() => {});
    } catch { /* Analytics is optional; never retry or interrupt navigation. */ }
    return true;
  }
  function click(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const name = event.target.closest<HTMLElement>("[data-analytics-event]")?.dataset.analyticsEvent;
    if (name) count(name);
  }
  function bottom() {
    frame = 0;
    const footer = document.querySelector("[data-analytics-end]");
    if (!scrolled || !footer) return;
    const rect = footer.getBoundingClientRect();
    if (rect.bottom <= innerHeight + 1 && rect.bottom > 0) count("page-bottom");
  }
  function scroll() {
    if (scrollY > 0) scrolled = true;
    if (!frame) frame = requestAnimationFrame(bottom);
  }
  function visible() { count(); }
  count();
  document.addEventListener("click", click, true);
  document.addEventListener("visibilitychange", visible);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener(analyticsPreferenceEvent, visible);
  return () => {
    active = false;
    cancelAnimationFrame(frame);
    document.removeEventListener("click", click, true);
    document.removeEventListener("visibilitychange", visible);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener(analyticsPreferenceEvent, visible);
  };
}
