import type { MetadataRoute } from "next";
import { absoluteSiteUrl, localePublicPath, normalizeRoutePath, siteConfig } from "../lib/site-config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const primary: MetadataRoute.Sitemap = siteConfig.routes.filter((route) => route.index !== false).map((route) => ({
    url: absoluteSiteUrl(normalizeRoutePath(route.path)),
    // The page's own last content change (written when its words are), never the build time.
    ...(route.lastModified ? { lastModified: route.lastModified } : {}),
    changeFrequency: route.path === "/" ? "weekly" : "monthly",
    priority: route.path === "/" ? 1 : 0.7,
  }));
  // Locale pages ship in the same sitemap under their public /{code}/ paths;
  // a site without locales contributes nothing here.
  const locales: MetadataRoute.Sitemap = (siteConfig.locales ?? []).flatMap((locale) =>
    locale.routes.filter((route) => route.index !== false).map((route) => ({
      url: absoluteSiteUrl(normalizeRoutePath(localePublicPath(locale.code, route.path))),
      ...(route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: normalizeRoutePath(route.path) === "/" ? "weekly" as const : "monthly" as const,
      priority: normalizeRoutePath(route.path) === "/" ? 0.8 : 0.6,
    })));
  const entries = [...primary, ...locales];
  // This guide has its own static page and is not registered in the catch-all.
  const guideUrl = absoluteSiteUrl("/ableton-find-bpm-of-clip");
  if (!entries.some((entry) => entry.url === guideUrl)) {
    entries.push({ url: guideUrl, lastModified: "2026-12-23", changeFrequency: "monthly", priority: 0.7 });
  }
  const flStudioGuideUrl = absoluteSiteUrl("/auto-detect-bpm-fl-studio");
  if (!entries.some((entry) => entry.url === flStudioGuideUrl)) {
    entries.push({ url: flStudioGuideUrl, lastModified: "2026-12-24", changeFrequency: "monthly", priority: 0.7 });
  }
  const tapCalculatorUrl = absoluteSiteUrl("/bpm-calculator-by-tapping");
  if (!entries.some((entry) => entry.url === tapCalculatorUrl)) {
    entries.push({ url: tapCalculatorUrl, lastModified: "2026-12-26", changeFrequency: "monthly", priority: 0.7 });
  }
  const abletonAutoDetectGuideUrl = absoluteSiteUrl("/ableton-auto-detect-bpm");
  if (!entries.some((entry) => entry.url === abletonAutoDetectGuideUrl)) {
    entries.push({ url: abletonAutoDetectGuideUrl, lastModified: "2026-12-27", changeFrequency: "monthly", priority: 0.7 });
  }
  return entries;
}
