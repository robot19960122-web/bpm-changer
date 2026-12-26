# Local BPM Finder and pricing proposal

- Scope: working /bpm-finder/ and local /pricing/ proposal, Quiet Tempo style.
- Rules loaded: shared v1.10.1 summaries; TOOL-001, TECH-001, PRICING-001. Previous existing-page copy/SEO retained; new route metadata added as noindex draft.
- Implemented: browser-worker BPM estimation; sample; limits; cancellation/stale-result suppression; half/double-time explanation; local pricing preview and calibration report.
- No payments, production records, push, deployment, or IndexNow.
- Release gates: validate detector with files/device matrix, approve route indexing/navigation/copy, implement paid differentiators and validate real costs before selling.

## Actual local acceptance

- Production-mode Next static export and TypeScript passed after final detector uncertainty guard.
- Synthetic rhythmic samples: 90, 120 and 150 BPM all estimated exactly; silence flagged uncertain by underlying engine, rejected by Finder.
- Browser: shipped Carefree sample returns 97 BPM; 6-second synthetic silent WAV produces no BPM result and a clear retry message.
- Desktop pricing cards reviewed at 1440×1100; mobile Finder/pricing at 390×844 have no horizontal overflow. Pricing has 3 cards, 7 FAQs, no checkout links; both new routes render noindex.
- Not tested: cross-browser/device matrix, full invalid-format/oversize/cancellation race suite, subjective BPM accuracy on arbitrary music. Static preview analytics POST may return 501 because Python server has no API.
- Existing route entries preserved; only two draft route entries/navigation links added. No existing content documents or public audio engine modified.
- Work remains uncommitted, unpushed and undeployed for Owner review.

## Owner revision: URLs, entitlements and connected workflow

- Existing inner paths, links, route canonical values and static export are slashless; Worker redirects known old slash paths with 308, preserving query. Sitemap normalizes all eligible paths, now contains homepage and BPM Finder. Other old noindex pages and draft pricing remain excluded.
- Finder area replaces upload with processing/result views; cancel and change-file controls are available. New selection clears stale result. Low-confidence/silent inputs show retry rather than fabricated BPM.
- IndexedDB one-use handoff carries File and BPM to Changer. URL only has a random lookup ID; consumed entry is deleted, URL parameter removed, file decodes locally. Ten-minute validity; expired entries swept on next save. No upload or account/quota backend added.
- Browser smoke passed: Carefree.wav -> 97 BPM -> Change tempo -> homepage displays the same file and original/target values both 97. No file re-selection. Mobile pricing and Finder do not overflow at 390px.
- Pricing v2 report/catalog replaces all old annual/Studio drafts: Free, $9.90 Pro ($4.99 first month), $19.90 Pro+. Proposed limits only; enforcement and paid launch remain blocked on trusted billing/quota integration and capacity validation.
- Local build/TypeScript and Worker syntax checks passed. No push, deployment or IndexNow. Remaining gaps: storage-denied/expiry/reload/multi-tab automation, cross-browser limits and large-file tests, trustworthy billing/usage enforcement.

## Local revision: tighter Free limits and page content

- Free: Finder 1 successful analysis/day and Changer 1 successful render/day, each independent; 10 MiB source size and 180-second decoded source duration. Paid Pro/Pro+ proposals unchanged.
- Runtime size/duration checks and upgrade guidance implemented in both tools. /pricing clearly discloses checkout unavailable. Daily browser-local reservations serialize with Web Locks, settle only success and release on failure/cancel; abandoned reservations expire in ten minutes. UTC rollover; browser storage clearing can bypass counters. This is NOT server-authoritative billing protection.
- Shared PlanCards ensures homepage, Finder and pricing use identical numbers. Homepage and Finder place plans immediately before visible FAQ. Finder adds definition/workflow/limits/practice example/privacy content. Home hero and FAQ updated for actual Free behavior; both FAQPage schemas use the visible FAQ data, no paid Offer schema added.
- Keyword metric: mobile rendered main text, FAQ collapsed, excluding nav/footer: 15 exact case-insensitive “BPM Finder” matches / 710 word tokens = 2.11% before the small pluralization polish. Final metric recorded in local QA. This is occurrence-per-word, not ranking or GEO outcome evidence.
- Browser acceptance: successful sample returns 97 BPM and increments Finder once; second Finder sample blocked with upgrade guide; Changer successful render increments once, second render blocked. Both tools reject 181-second WAV and expose upgrade guide. Finder rejects 10 MiB+1 byte. Synthetic counter test: concurrent admission permits one; cancellation releases slot; successful retry consumes slot; other tool unaffected.
- Final build, TypeScript and diff checks performed locally. No commit/push/deployment/IndexNow. Storage-denied recovery and cross-browser/device matrices remain outside acceptance.
