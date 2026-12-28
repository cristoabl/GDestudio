"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { GA_MEASUREMENT_ID, SECTION_DWELL_MS, trackEvent, trackSectionView } from "@/lib/analytics";

// Home sections with normal scroll. ScrollExperience reports each project on its own.
const SECTIONS = ["services", "process", "about", "testimonials", "faq", "contact"];

// Loads Google Analytics and reports contact-link clicks from any page.
// A single delegated listener covers every WhatsApp and email link, including server-rendered ones.
export default function ConversionTracking() {
  const pathname = usePathname();
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const href = (event.target as Element).closest("a")?.getAttribute("href") ?? "";
      if (href.includes("wa.me/")) {
        trackEvent("whatsapp_click", { link_text: new URL(href).searchParams.get("text") ?? "" });
      } else if (href.startsWith("mailto:")) {
        trackEvent("email_click");
      }
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    const names = new Map<Element, string>();
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    // A section is being read while it crosses the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          clearTimeout(timers.get(target));
          const name = names.get(target);
          if (isIntersecting && name) {
            timers.set(target, setTimeout(() => trackSectionView(name), SECTION_DWELL_MS));
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const id of SECTIONS) {
      const section = document.getElementById(id);
      // A pinned stage is taller than what is seen of it: only its own track counts.
      const target = section?.querySelector("[data-immersive]") ?? section;
      if (target) {
        names.set(target, id);
        observer.observe(target);
      }
    }
    return () => {
      observer.disconnect();
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [pathname]);

  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`// Only the published site counts: local runs and previews stay out of the reports.
window['ga-disable-${GA_MEASUREMENT_ID}'] = !/(^|\\.)gdestudio\\.com\\.ar$/.test(location.hostname);
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
      </Script>
    </>
  );
}
