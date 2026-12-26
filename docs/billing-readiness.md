# Billing integration and launch evidence

The paid-launch configuration enables production Checkout after the verified sandbox payments and manual production Google login documented in the final verification section below. Earlier preparation notes are historical. Exact main/Worker deployment receipts are recorded separately; no real live customer charge is claimed.

## Applicable rules and approved policies

Shared standards v1.10.1: AUTH-001, USER-001, ACCOUNT-001, PAYMENT-001, PRICING-001, TECH-001, IDENTITY-001, SEO-001 and RELEASE-001. Site identity remains BPM Changer/support@bpmchanger.com. Owner approved the narrow Google OAuth support-contact exception; personal contact details are not copied into public configuration. Google policy acceptance and creation of the seven-permission live/sandbox runtime keys were explicitly approved.

Pro: USD 9.90/month, first Pro subscription's first month USD 4.99; Pro+: USD 19.90/month. Separate Finder/Changer allowances and file limits are in config/commerce-contract.json. Cancellation keeps access to the paid period end. Refund requests within seven days require unused current-period allowance and review. No automated financial refund action is implemented or authorized. Owner deferred new Stripe Tax integration; existing account settings are preserved, without a tax exemption claim.

## Provider configuration verified on 2026-12-22

- Dedicated Google project bpmchanger-com: external Production audience, Web client for https://bpmchanger.com, homepage/privacy/terms/authorized domain saved. Public client ID in config/google-project.json. GIS requires no client secret. Real button/One Tap and two-user browser tests remain outstanding.
- Dedicated Stripe live and sandbox catalogs, USD monthly prices, product-scoped 491-cent once-only Pro coupon. Non-secret identifiers are recorded in the commerce contract.
- Both Workers have encrypted STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET; independently confirmed by CLI secret-name reads. Runtime keys have exactly seven permissions: Charges and Refunds read; Checkout Sessions write; Customer Portal write; Customers write; Invoices read; Prices read; Subscriptions read. No refund/payout/transfer writes or full account scope. Keys were copied directly through the authorized Cloudflare dashboard; no runtime/signing secret was saved to source files or shell history.
- Separate webhook endpoints listen to the 13 handled events. Endpoint/runtime API version 2026-12-16.endive matches installed Stripe 23.4.0. Separate customer portals permit invoice history, payment method update and cancellation at period end, with plan/quantity switching disabled.
- Migrations 0003/0004 applied to remote preview; additive migration 0004 applied to the existing dedicated production D1. Existing auth schema had already been installed. No synthetic production users were created.

## Implementation

Server-owned Checkout mapping, authenticated purchase attempts, pending-order uniqueness and Stripe idempotency; local purchase intent resumes after verified Google login. All paid cards share the purchase component, and production availability follows the backend gate. Changing an open Checkout's plan expires that Checkout first; a different in-flight plan is rejected rather than silently charging the wrong plan. Adaptive Pricing is explicitly disabled because the approved offer and invoice fulfillment use USD.

Signed, bounded webhook input; environment, ownership, product/price, invoice amount/currency/period checks; one successful Stripe PaymentIntent-backed invoice payment and a captured, non-refunded, undisputed charge required. Checkout establishes ownership only; paid invoices grant immutable periods. Duplicate invoices cannot replenish allowance. Failure and lifecycle events never grant periods. Paid access expires without renewal. Refund/dispute/fraud notifications create durable billing reviews that hold paid access pending operator review; no funds are moved by these handlers.

Durable event receipts and bounded reconciliation helper; sandbox five-minute cron is configured. The paid-launch configuration enables the same five-minute production reconciliation schedule. Recovery was verified in the dedicated sandbox; pending-event and risk review monitoring remain operator responsibilities.

Account-scoped atomic processing reservations with two-hour leases, one active task across both tools, success/failure settlement, limits from the paid-period projection, and up to 50 actual account records. Stranded active tasks can be canceled from the account page. Anonymous Free uses local counters. Browser completion reports are not cryptographic proof of audio computation. Audio/results stay on-device; filenames/audio are not uploaded, and history does not invent server-hosted downloads.

## Verification completed

- Nine Node/SQLite/official-SDK tests: duplicate fulfillment, identity/environment/amount/price rejection, risk/manual-payment rejection, out-of-order periods, atomic quota behavior, cross-user/origin/file boundaries, expiry, disabled checkout, valid/current webhook signatures. Stripe resource data in these tests is synthetic, not an actual payment.
- Actual local workerd/D1 fixtures: identity lookup, cross-user rejection, success/duplicate settlement, exhaustion, file caps and closed checkout.
- Actual exported Worker/WASM and native Chrome browser: synthetic mono PCM WAV at 8 kHz, 20 minutes (19,200,044 input bytes) and 60 minutes (57,600,044 bytes), browser decode, tempo ratio 1.1, output re-decode and retained 220 Hz pitch. Chrome elapsed 3,397 ms / 10,414 ms. This does not validate every sample rate, stereo maximum-size file, mobile device or Safari; browser memory can impose lower practical limits.
- Preview d7325f9 foundation deployed as Worker version 2dad6a13-3d94-46ed-b57b-fd8f79c009f3. Preview APIs confirm billing enabled in sandbox and guest signed out. Synthetic remote preview users are explicitly marked by synthetic-sandbox Google subject prefixes, not represented as real Google logins. Their opaque fixture sessions are in restricted, ignored QA storage, never production.
- Actual authenticated preview API created a Stripe-hosted Pro Checkout. Native Chrome and Firefox visibly showed sandbox, USD 4.99 first month, then USD 9.90; account remained Free before payment. No card payment was submitted. Adaptive currency selector originally offered SGD; this uncovered the fixed-USD correction above.
- Production static build/TypeScript and Worker dry-run passed. Wrangler was pinned to 4.176.2 after 4.148.0's metadata-fetch compatibility failure; intermittent network failures remain separate from successful deployment receipts. npm audit still reports ten inherited transitive issues; no force dependency upgrade was run.

## Initial interactive blockers (resolved in the update below)

Browser control subsequently timed out in the in-app browser and native browsers. Official test-card submission, externally delivered signed payment notification, actual paid entitlement, Pro+ payment, renewals, cancellation, failed payment, duplicate/out-of-order delivery and recovery remain unverified. Actual Google production login, explicit-button/One Tap behavior, session restore/logout, purchase continuity and two-user browser separation also remain unverified. Do not enable production checkout or replace preview pricing claims before these pass.

Foundation deployment must use pushed main, a production build with the exact source SHA and correct indexability. Record actual deployment/HTTP evidence externally in the release artifact. Complete applicable IndexNow and operations closeout; missing access/configuration is pending work, not a successful receipt. The paid launch still needs final active-plan copy and a fresh SEO/GEO consistency pass, including limits and refund/cancellation text.

## Paid launch verification update — 2026-12-22

This update supersedes the earlier interactive-launch blockers above. Owner completed the fresh dedicated-sandbox Checkout sessions for both plans. Stripe independently reports complete/paid, USD 499 cents for Pro and 1,990 cents for Pro+, with separate real sandbox subscriptions. The first session expired unpaid before this fresh test, and its received expiry event granted no period.

Actual signed provider notifications fulfilled both real sandbox invoices into the remote preview D1, and authenticated account reads show Pro 300/100 with 100 MiB/1,200-second caps and Pro+ 1,000/400 with 200 MiB/3,600-second caps. All checkout-completed, subscription-created and invoice-paid receipts were processed. The Pro subscription's recurring Price is USD 990/month; the once-only introductory discount has finished on the subscription.

Actual remote Worker/D1 tests passed for both paid tiers: file size/duration boundary rejection, cross-user settlement rejection, idempotent successful settlement, and failed-task release without allowance consumption. These settlement calls used explicitly synthetic processing fixtures; the browser audio engine was validated independently as described above. An existing signature-verified Pro invoice event was requeued in the durable recovery table to exercise the real scheduled recovery path. The cron processed it again; both invoices still have exactly one paid period, and Pro's Finder/Changer consumption remained one each rather than being refilled.

A real sandbox Pro+ subscription was set to cancel_at_period_end through Stripe; status stayed active, cancellation time matched the paid-period end and Pro+ access remained available. Authenticated creation of a Stripe-hosted billing-portal session succeeded. No refund or live customer charge was performed.

Owner reports production Google sign-in and avatar/account behavior working. Independent production D1 reads confirm one verified Google user, one successful-login event and one active session. Foundation main 56cdfd591180e95a88fbfd8eb51968712544c72a was deployed as Worker 7fb3ba8e-bb93-4dc2-8f48-452282788110; live homepage/Finder/account/pricing and auth APIs match that release. Unsigned production webhook input was rejected with 400. The live Stripe account independently reports charges_enabled, payouts_enabled and details_submitted true, with the correct site/support identity.

The paid-launch candidate enables production billing and five-minute reconciliation, updates active pricing/FAQ/metadata copy, and polls account payment verification for a bounded period without granting from the return URL. Existing subscribers receive an explanation before starting a different plan; unresolved older checkout attempts direct customers to support. Ten Node/SQLite/SDK tests pass, including a full-price renewal period that does not reset current usage early.

Remaining limits: an actual recurring renewal/failed renewal has not yet occurred; these branches have synthetic/provider-resource tests rather than a real future charge. A separate second real Google identity, every One Tap/browser condition, current mobile screenshots and real live charge settlement are not claimed verified. Production test browsing is not reliably excluded from anonymous traffic metrics. No IndexNow receipt, mailbox round-trip or operations sync should be inferred from this document; release closeout records these independently.
