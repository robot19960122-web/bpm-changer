"use client";

import { useEffect } from "react";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src: string; domain: string };
};

type Clarity = ((...args: unknown[]) => void) & { q?: IArguments[] };

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: Clarity;
};

export function ProductionAnalytics({
  siteConfig,
}: {
  siteConfig: { analyticsTags?: AnalyticsTags };
}) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const analyticsWindow = window as AnalyticsWindow;
    const { ga4, clarity, gtm, cloudflare, plausible } = tags;

    function appendTag(
      vendor: keyof AnalyticsTags,
      src: string,
      prepare?: (script: HTMLScriptElement) => void,
    ) {
      // Leave scripts in place across layout remounts, including effect replay.
      if (document.head.querySelector(`script[data-production-analytics="${vendor}"]`)) {
        return;
      }

      const script = document.createElement("script");
      script.setAttribute("data-production-analytics", vendor);
      script.src = src;
      if (vendor === "plausible") {
        script.defer = true;
      } else {
        script.async = true;
      }
      prepare?.(script);
      document.head.appendChild(script);
    }

    if (ga4) {
      appendTag("ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`, () => {
        analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
        const gtag = (analyticsWindow.gtag = function (..._args: unknown[]) {
          analyticsWindow.dataLayer!.push(arguments);
        });
        gtag("js", new Date());
        gtag("config", ga4);
      });
    }

    if (clarity) {
      appendTag("clarity", `https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`, () => {
        const queue: Clarity = function () {
          (queue.q = queue.q || []).push(arguments);
        };
        analyticsWindow.clarity = analyticsWindow.clarity || queue;
      });
    }

    if (gtm) {
      appendTag("gtm", `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`, () => {
        analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
        analyticsWindow.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      });
    }

    if (cloudflare) {
      appendTag("cloudflare", "https://static.cloudflareinsights.com/beacon.min.js", (script) => {
        script.setAttribute("data-cf-beacon", JSON.stringify({ token: cloudflare }));
      });
    }

    if (plausible?.src && plausible.domain) {
      appendTag("plausible", plausible.src, (script) => {
        script.setAttribute("data-domain", plausible.domain);
      });
    }
  }, [siteConfig]);

  return null;
}
