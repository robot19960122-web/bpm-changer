# Pricing proposal v2 — Owner revision

Status: NEEDS_REVIEW. Supersedes the $4.99/$9.99 and annual-plan draft. Prices are USD. No checkout, subscription, account or quota system is enabled. This is a local proposal, not an active offer.

| Plan | Monthly price | Finder success count | Changer success count | Per-file size | Decoded duration |
|---|---|---|---|---|---|
| Free | $0 | 1/day | 1/day | 10 MiB | 3 min |
| Pro | $9.90; first month $4.99 | 300/billing month | 100/billing month | 100 MiB | 20 min |
| Pro+ | $19.90 | 1,000/billing month | 400/billing month | 200 MiB | 60 min |

## Policy and offer

One active task at a time, mono/stereo MP3 or PCM WAV. Each file must satisfy both size and decoded-duration limits. Finder analyzes its first 90 seconds, even on a longer file. Browser memory may impose lower practical ceilings. There is no batch/API/cloud-storage entitlement in this proposal.

Free day boundary is 00:00 UTC. Paid allowances reset on monthly billing renewal; no rollover. One successful BPM result uses one Finder processing. One successfully generated tempo result uses one Changer processing. Playback and repeated download of the same result are not charged; failure, cancellation and rejected inputs do not consume allowance. Finder-to-Changer carries source file/BPM, but a new Changer result uses its separate allowance. Server reservations, idempotency and trusted entitlement records are required before enforcement; localStorage is not authoritative.

Pro first month: $4.99 for a new subscriber's first billing month only, then $9.90/month until cancellation. No free trial; no repeat-discount assumption for resubscriptions. First-year total with 11 full renewals = $113.89; normal 12 months = $118.80; saving $4.91 (49.6% of first month's normal charge, not a recurring discount). Pro+ 12 monthly payments = $238.80. Annual subscriptions removed until requested. Taxes, refunds, cancellation deadline and promotion eligibility must be finalized before paid launch.

## Evidence and cost boundaries

These prices are Owner-specified. Historical official competitor research from the previous draft: https://tunebat.com/ANALYZER showed $7.99/month and $35.88/year; not refreshed in this revision, not a like-for-like willingness-to-pay comparison. Our numbers are not claimed cheaper or more accurate. Larger quotas and sizes are value hypotheses, not validated capacity.

Actual invoices, DAU, conversion, payment fee schedule, support and storage costs are unknown. Audio processing is on the user's device; delivery, Worker/event requests, billing/auth/support still cost money. Daily free cost model: D×(R×q+B×b+M×s)+fixed allocation. Paid monthly contribution: P×(1−fee_rate)−fixed_fee−support−other_variable_cost. No real profit forecast possible yet.

Illustrative sensitivity ONLY: fee assumption 4% + $0.35 and $0.50 monthly support gives Pro intro $3.9404, Pro renewal $8.654, Pro+ $18.254 contribution before other expenses/taxes/refunds. At illustrative fixed $10/month and all other costs excluded, first-month Pro needs 3 accounts, renewal Pro 2, Pro+ 1; these are optimistic scenario break-even counts, not business evidence.

## Implementation handoff

Catalog: lib/pricing-proposal.ts. Free runtime now checks 10 MiB and 180 seconds and uses a browser-local daily counter (one success of each tool per UTC day). This is not trustworthy account metering; clearing storage bypasses it. Paid entitlements remain unimplemented. Both cards and FAQ call out proposed status; 200 MiB/60 min require device testing and memory safeguards. Do not silently enable paid rights. Suggested trusted fields: plan_id, period_start/end, finder_limit/used/reserved, changer_limit/used/reserved, max_bytes, max_duration_seconds, intro_consumed, provider_subscription_id. Before launch implement verified billing events, atomic quota reservation/settlement and failures without double counting; assess account binding, rollback and support policy.

Quality: bounded limits and renewal disclosure present; no unlimited claims, lifetime or fake Buy action; 9 FAQ entries. Actual profitability, trustworthy metering and large-file capacity remain unverified.

[NEEDS_REVIEW]
