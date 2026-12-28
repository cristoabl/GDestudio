// Google Analytics 4 measurement ID ("G-XXXXXXXXXX"). Public value, not a secret.
// While empty, no Google script is loaded and trackEvent is a no-op.
export const GA_MEASUREMENT_ID = "G-MPTCYTNMJE";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params?: Record<string, string>) {
  window.gtag?.("event", name, params);
}

const seenSections = new Set<string>();

/** Reports how far visitors get. Each section counts once per page load. */
export function trackSectionView(section: string) {
  if (seenSections.has(section)) return;
  seenSections.add(section);
  trackEvent("section_view", { section });
}

/** Time on screen before a section counts, so jumping through the menu does not count them all. */
export const SECTION_DWELL_MS = 1000;
