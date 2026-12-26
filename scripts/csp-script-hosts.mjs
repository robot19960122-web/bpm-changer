// Single source of truth for the script hosts a generated site may load.
//
// Two consumers, one list — they must never drift:
//   - engine/src/qa.ts builds its "no external dependencies" sanction regex
//     from SANCTIONED_SCRIPT_URL_PREFIXES (exact URL prefixes, strict gate).
//   - templates/site/scripts/generate-csp-manifest.mjs derives the script-src
//     host allowlist for dist/__shipsite/csp.json from cspScriptSrcHosts()
//     (host-level, deliberately wider — see below).
//
// The template copy ships into every generated site as
// scripts/csp-script-hosts.mjs via the template manifest, whose source entry
// points at THIS file — there is no second copy to keep in sync.
//
// Plain .mjs on purpose: the generated site's postbuild step runs it under
// bare node with no TypeScript toolchain. Types live in the sibling
// csp-script-hosts.d.mts declaration.
//
// This module never special-cases a project, keyword, or vertical.

// The exact script URL prefixes the QA self-containment gate sanctions.
// Order matters for the regex alternation: www.shipsite.ai before shipsite.ai
// keeps the historical first-match behavior.
// shipsite.ai is not here: a generated site loads nothing from the platform
// that built it (owner rule 2026-11-12); its runtime is its own
// /__shipsite/runtime.js.
export const SANCTIONED_SCRIPT_URL_PREFIXES = Object.freeze([
  "https://accounts.google.com/gsi/client",
  "https://www.googletagmanager.com/gtag/js",
  // Google Tag Manager's container loader (the owner's analyticsTags.gtm).
  "https://www.googletagmanager.com/gtm.js",
  "https://www.clarity.ms/tag/",
  "https://plausible.io/js/script.js",
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js",
]);

// Analytics loaders and their script dependencies, shared by the manifest
// and the Worker's production policy. Reporting endpoints are not script hosts.
export const MEASUREMENT_SCRIPT_HOSTS = Object.freeze([
  "https://www.googletagmanager.com",
  "https://www.google-analytics.com",
  "https://www.clarity.ms",
  "https://scripts.clarity.ms",
  "https://static.cloudflareinsights.com",
  "https://plausible.io",
]);

// Preserve existing ad script permissions. The QA gate still uses exact URL prefixes.
export const CSP_EXTRA_SCRIPT_HOSTS = Object.freeze([
  ...MEASUREMENT_SCRIPT_HOSTS,
  "https://*.googlesyndication.com",
  "https://*.doubleclick.net",
  "https://www.googleadservices.com",
  "https://adservice.google.com",
  "https://*.adtrafficquality.google",
  "https://fundingchoicesmessages.google.com",
]);

export function plausibleOriginFor(siteConfig) {
  const src = siteConfig?.analyticsTags?.plausible?.src;
  if (typeof src !== "string" || !src) return null;
  try {
    const url = new URL(src);
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * The script-src host allowlist for one generated site: the origins of every
 * sanctioned URL prefix, the explicit analytics and existing ad script hosts,
 * plus any configured Plausible or ad loader origin. Deterministic (sorted,
 * deduplicated) so the
 * emitted csp.json is byte-stable across rebuilds of the same inputs.
 * @param {{ ads?: { scriptUrl?: string } | null, analyticsTags?: { plausible?: { src?: string } | null } | null } | null | undefined} siteConfig
 * @returns {string[]}
 */
export function cspScriptSrcHosts(siteConfig) {
  const hosts = new Set(CSP_EXTRA_SCRIPT_HOSTS);
  for (const prefix of SANCTIONED_SCRIPT_URL_PREFIXES) {
    try {
      hosts.add(new URL(prefix).origin);
    } catch {
      // A malformed prefix must never break manifest generation.
    }
  }
  const plausibleOrigin = plausibleOriginFor(siteConfig);
  if (plausibleOrigin) hosts.add(plausibleOrigin);
  const zoneScriptUrl = siteConfig?.ads?.scriptUrl;
  if (typeof zoneScriptUrl === "string" && zoneScriptUrl) {
    try {
      const origin = new URL(zoneScriptUrl).origin;
      if (origin.startsWith("https://")) hosts.add(origin);
    } catch {
      // An unparseable owner-configured URL simply contributes no host.
    }
  }
  return [...hosts].sort((left, right) => left.localeCompare(right, "en"));
}
