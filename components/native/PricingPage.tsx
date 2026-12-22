import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import PlanCards from './PlanCards';
const faqs=[
 ['How do I subscribe?','Choose Pro or Pro+, sign in with Google, and continue to secure Stripe Checkout. Your selected plan is preserved through sign-in. Paid access appears after the server verifies payment.'],
 ['How does the Pro first-month offer work?','Your first Pro subscription costs USD 4.99 for the first billing month, then renews at USD 9.90/month until canceled. This is a one-time introductory discount, not a free trial. Pro+ costs USD 19.90/month.'],
 ['How are processing counts measured?','Finder and Changer have separate allowances. A successful BPM estimate uses one Finder processing; a successfully generated tempo result uses one Changer processing. Replaying or downloading the same result does not use another processing.'],
 ['When do allowances reset?','Free allowances reset daily at 00:00 UTC. Paid allowances renew with each successfully paid monthly billing period. Unused processing does not roll over.'],
 ['What if a file fails?','Rejected or failed processing does not consume allowance. Signed-in processing uses server-side reservations; only successfully confirmed processing consumes allowance. You can cancel a stranded running task from your account.'],
 ['Can I process any file within my plan?','Both the file-size and source-duration limits must be satisfied. Use MP3 or PCM WAV, mono or stereo, with one active task at a time. Browser memory can impose a lower practical limit; try a shorter file if your device cannot decode or process it.'],
 ['Does Finder use a separate allowance when I switch to Changer?','Finder uses one successful analysis; Change tempo carries that file and BPM into Changer. A Changer allowance is used only when a new tempo result is generated.'],
 ['How do I cancel?','Open your account and choose Manage subscription to cancel in the Stripe billing portal. Cancellation stops renewal and keeps access until the current paid period ends.'],
 ['Can I get a refund?','Request a refund within 7 days of payment if the current paid-period allowance is unused. Contact support@bpmchanger.com. Requests are reviewed rather than processed automatically; mandatory legal rights are unaffected.'],
 ['Where can I see my usage?','Your account shows verified plan allowances, usage and recent account processing records. Audio and results remain on your device. Anonymous browser-local records from before sign-in are not imported.'],
];
export default function PricingPage({config}:NativeRouteProps){return <><SiteHeader config={config}/><main id="main-content" tabIndex={-1} className="pricing-preview ss-container"><header><p className="draft-label">Monthly plans · Cancel anytime</p><h1>A plan for your practice</h1><p>Choose processing allowances for BPM Finder and BPM Changer. Your audio stays on your device.</p></header><PlanCards/><section className="pricing-faq"><h2>Questions about your plan</h2>{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section></main><SiteFooter config={config}/></>}
