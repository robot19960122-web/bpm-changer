# Billing integration — paid launch pending

Production checkout remains disabled. Provider setup, source code and local tests do not by themselves prove a working payment chain. This foundation release must not be described as accepting payments until the outstanding interactive and provider tests pass.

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

Server-owned Checkout mapping, authenticated purchase attempts, pending-order uniqueness and Stripe idempotency; local purchase intent resumes after verified Google login. All paid cards share the purchase component, and production availability follows the disabled backend gate. Changing an open Checkout's plan expires that Checkout first; a different in-flight plan is rejected rather than silently charging the wrong plan. Adaptive Pricing is explicitly disabled because the approved offer and invoice fulfillment use USD.

Signed, bounded webhook input; environment, ownership, product/price, invoice amount/currency/period checks; one successful Stripe PaymentIntent-backed invoice payment and a captured, non-refunded, undisputed charge required. Checkout establishes ownership only; paid invoices grant immutable periods. Duplicate invoices cannot replenish allowance. Failure and lifecycle events never grant periods. Paid access expires without renewal. Refund/dispute/fraud notifications create durable billing reviews that hold paid access pending operator review; no funds are moved by these handlers.

Durable event receipts and bounded reconciliation helper; sandbox five-minute cron is configured. Production reconciliation remains off while checkout is disabled. Before launch verify recovery, pending-event/risk monitoring and the reviewed resolution process.

Account-scoped atomic processing reservations with two-hour leases, one active task across both tools, success/failure settlement, limits from the paid-period projection, and up to 50 actual account records. Stranded active tasks can be canceled from the account page. Anonymous Free uses local counters. Browser completion reports are not cryptographic proof of audio computation. Audio/results stay on-device; filenames/audio are not uploaded, and history does not invent server-hosted downloads.

## Verification completed

- Nine Node/SQLite/official-SDK tests: duplicate fulfillment, identity/environment/amount/price rejection, risk/manual-payment rejection, out-of-order periods, atomic quota behavior, cross-user/origin/file boundaries, expiry, disabled checkout, valid/current webhook signatures. Stripe resource data in these tests is synthetic, not an actual payment.
- Actual local workerd/D1 fixtures: identity lookup, cross-user rejection, success/duplicate settlement, exhaustion, file caps and closed checkout.
- Actual exported Worker/WASM and native Chrome browser: synthetic mono PCM WAV at 8 kHz, 20 minutes (19,200,044 input bytes) and 60 minutes (57,600,044 bytes), browser decode, tempo ratio 1.1, output re-decode and retained 220 Hz pitch. Chrome elapsed 3,397 ms / 10,414 ms. This does not validate every sample rate, stereo maximum-size file, mobile device or Safari; browser memory can impose lower practical limits.
- Preview d7325f9 foundation deployed as Worker version 2dad6a13-3d94-46ed-b57b-fd8f79c009f3. Preview APIs confirm billing enabled in sandbox and guest signed out. Synthetic remote preview users are explicitly marked by synthetic-sandbox Google subject prefixes, not represented as real Google logins. Their opaque fixture sessions are in restricted, ignored QA storage, never production.
- Actual authenticated preview API created a Stripe-hosted Pro Checkout. Native Chrome and Firefox visibly showed sandbox, USD 4.99 first month, then USD 9.90; account remained Free before payment. No card payment was submitted. Adaptive currency selector originally offered SGD; this uncovered the fixed-USD correction above.
- Production static build/TypeScript and Worker dry-run passed. Wrangler was pinned to 4.176.2 after 4.148.0's metadata-fetch compatibility failure; intermittent network failures remain separate from successful deployment receipts. npm audit still reports ten inherited transitive issues; no force dependency upgrade was run.

## Outstanding launch gates

Browser control subsequently timed out in the in-app browser and native browsers. Official test-card submission, externally delivered signed payment notification, actual paid entitlement, Pro+ payment, renewals, cancellation, failed payment, duplicate/out-of-order delivery and recovery remain unverified. Actual Google production login, explicit-button/One Tap behavior, session restore/logout, purchase continuity and two-user browser separation also remain unverified. Do not enable production checkout or replace preview pricing claims before these pass.

Foundation deployment must use pushed main, a production build with the exact source SHA and correct indexability. Record actual deployment/HTTP evidence externally in the release artifact. Complete applicable IndexNow and operations closeout; missing access/configuration is pending work, not a successful receipt. The paid launch still needs final active-plan copy and a fresh SEO/GEO consistency pass, including limits and refund/cancellation text.
