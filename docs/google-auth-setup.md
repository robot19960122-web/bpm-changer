# Google sign-in and user storage — integration readiness

## Implemented

- Google Identity Services official Continue with Google button and One Tap; both FedCM flags enabled. Header Sign in opens the compact dialog; confirmed server identity replaces it with initial avatar linking directly to /account.
- ID tokens verified with jose using Google's remote JWKS, RS256, issuer, audience, age and nonce; verified email required. Identity is keyed by Google sub; same email is never used to merge separate subjects. Passwords/ID tokens not persisted.
- First-party secure HttpOnly SameSite=Lax session cookies; hashed opaque session token stored server-side; 30-day absolute session; origin checking, bounded JSON body, single-use ten-minute nonce and authentication rate limit. Logout revokes current session.
- users stores site user ID, Google sub, username/display name, verified email, optional picture, created/updated/last-login Unix seconds and successful login count. Separate login events distinguish client-reported button/One Tap method; refresh/session read does not add login events.
- /account is authenticated-data-only through /api/auth/me and noindex. Current plan is truthfully Free; no paid state or processing history is fabricated.

## Actual database work

Production site-specific D1 bpm-changer-contact-production (existing dedicated site database) inspected before migration: no users/auth tables. Pre-change schema export saved under .cache/pre-google-schema.sql (no user data). Additive migrations/0003_google_auth.sql applied locally and to production; independent read verifies users, user_login_events, auth_sessions and auth_challenges. users_count=0; no synthetic users added to production, no unrelated tables modified. Schema installation does not mean login code is deployed.

## Required setup

Only GOOGLE_CLIENT_ID is required for this GIS ID-token flow. Client Secret is NOT required. Set a Google OAuth Web client for this site, authorized JavaScript origin https://bpmchanger.com. Use a separate development client allowing http://localhost:4174 and/or http://127.0.0.1:4174 as actually configured in Google. Add the production client ID to the Worker environment securely via wrangler secret put GOOGLE_CLIENT_ID --env production, or a reviewed vars configuration; development ID belongs in .dev.vars, never a different site's client.

Client ID is public, but no token/secret should be pasted into chat. App name/branding and user consent configuration must belong to BPM Changer. After configuration perform real Google button and One Tap tests, confirm backend cookie, account page and users row, repeat login/profile update, logout/replay/expiry, and two-user separation. FedCM prompt availability is subject to browser/provider controls; retain explicit button.

## Verification completed

Production-mode build including TypeScript passes. Real auth SQL UPSERT tested on isolated SQLite: stable registration timestamp and user ID, profile update and incremented successful count, separate Google subjects with same email, one-use nonce. Handler rejects foreign origin (403), missing nonce (401), malformed credential (401) and oversized body (413) without touching DB. Local Worker missing-config endpoint returns configured:false and /me signedIn:false. Browser account page is noindex, missing-config dialog is honest, keyboard close/focus handling implemented. CSP manifest must include https://accounts.google.com; Worker allows GIS frame and identity-credentials-get=(self).

Not verified: real Google consent/button/One Tap, signed valid Google ID token, actual signed-in browser cookie path, two real identities. No production login code deployment or successful-login claim until site Client ID is available. Existing dependency audit reports issues in OpenNext/build transitive dependencies; jose/stripe are not listed in the audit findings. No broad dependency upgrade attempted.

## Billing remains separate and disabled

Owner approved Pro $9.90/month ($4.99 first month, $4.91 one-time discount) and Pro+ $19.90/month. Refund request within 7 days only when current paid-period allowance unused; cancellation preserves access to paid period end. Machine-readable policy in config/commerce-contract.json. Stripe account selection, test/live runtime keys/catalog, signature-verified webhook processing, trusted quota/account entitlement lifecycle, real sandbox test and paid capacity validation remain necessary. No formal Stripe products created, checkout enabled, payment links exposed or funds moved. Installing SDK and recording this contract are preparation, not a completed payment chain.

References: https://developers.google.com/identity/gsi/web/reference/js-reference and https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

## Browser setup progress — 2026-12-22

Created a dedicated Google Cloud project named BPM Changer, ID bpmchanger-com. Current browser is on Google Auth Platform initial branding form for that project. App name entered. The only offered user-support email is the owner's Gmail; no managed Google Group or site support identity is available. Selection not submitted. Awaiting Owner decision for a narrowly scoped OAuth support-email exception versus providing a Google-eligible support@bpmchanger.com identity. No OAuth client ID/secret created and no consent-policy agreement accepted.

Stripe connector now exposes BPMChanger.com production and dedicated sandbox. Production charges_enabled and payouts_enabled are true, account support identity uses the site's support mailbox, and active product/price searches are empty. No other site's account was changed; no products, prices, discounts or live payment links created. Tax treatment question is pending as required by the Stripe product-creation tool. No account activation or verified payment integration claim follows from account readiness alone.

Owner approved Google OAuth support-email exception and requested no new tax integration. Support email selected, app name BPM Changer, external audience and project contact filled. Browser is at the final checkbox accepting Google API Services User Data Policy. Browser action-time agreement confirmation requested; checkbox and final submission remain untouched pending answer. Web Client not yet created.

Live and sandbox Pro/Pro+ products and monthly USD prices created; Pro first-invoice coupon discounts 491 cents once and is product-scoped. IDs recorded in config/commerce-contract.json. No customer subscriptions, Payment Links, charges, tax registration changes or paid checkout activation. Per-user one-time promotion eligibility must be enforced by the future checkout backend, not by coupon metadata. Stripe runtime key/webhook/entitlement integration and actual sandbox payment are still outstanding.

## Completed Cloud configuration — 2026-12-22

Following explicit Owner approval of the Google policy and the narrow OAuth support-email exception, the dedicated project now has a Web application client named BPM Changer Web Production. Public Client ID and links are in config/google-project.json. The only JavaScript origin is https://bpmchanger.com; audience is Production, external. Branding saved with homepage, privacy, terms and authorized domain bpmchanger.com. This GIS callback flow does not use the generated client secret; no secret was copied to the repo or downloaded. Earlier setup-progress entries above are historical, superseded by this entry.

Production Worker vars now contain the public Client ID. This is local configuration until a main release is deployed. Actual Google button/One Tap login and session tests remain outstanding.
