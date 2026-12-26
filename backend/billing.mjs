import Stripe from 'stripe';
import contract from '../config/commerce-contract.json' with {type:'json'};
import {currentUser,json,sameOrigin} from './auth.mjs';
import {clock,readSmallJSON} from './entitlements.mjs';
export const BILLING_EVENTS=['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.expired','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','invoice.paid','invoice.payment_failed','invoice.payment_action_required','invoice.finalization_failed','charge.refunded','charge.dispute.created','radar.early_fraud_warning.created'];
const idOf=x=>typeof x==='string'?x:x?.id;
export function stripeClient(env){return new Stripe(env.STRIPE_SECRET_KEY,{apiVersion:'2026-12-16.endive',httpClient:Stripe.createFetchHttpClient(),maxNetworkRetries:2,timeout:15000});}
export function catalog(env){return env.STRIPE_MODE==='live'?contract.liveCatalog:contract.sandboxCatalog;}
function assertMode(object,env){if(object.livemode!==(env.STRIPE_MODE==='live'))throw new Error('environment_mismatch');}
const enabled=env=>env.BILLING_ENABLED==='true'&&env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET&&['live','sandbox'].includes(env.STRIPE_MODE);
export async function handleBilling(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/billing/config'&&request.method==='GET')return json({enabled:Boolean(enabled(env))});
 if(path==='/api/billing/webhook')return webhook(request,env);
 if(!enabled(env))return json({error:'billing_unavailable'},503);
 if(request.method!=='POST')return json({error:'method_not_allowed'},405);
 if(!sameOrigin(request))return json({error:'origin_not_allowed'},403);
 const user=await currentUser(request,env);if(!user)return json({error:'sign_in_required'},401);
 const rate=await env.AUTH_RATE_LIMITER.limit({key:'billing:'+user.id});if(!rate.success)return json({error:'rate_limited'},429);
 const stripe=stripeClient(env),origin=new URL(env.NEXT_PUBLIC_SITE_URL).origin;
 try{
  if(path==='/api/billing/portal'){
   const customer=await env.DB.prepare('SELECT customer_id FROM billing_customers WHERE user_id=?').bind(user.id).first();
   if(!customer)return json({error:'no_billing_account'},404);
   const session=await stripe.billingPortal.sessions.create({customer:customer.customer_id,return_url:origin+'/account',configuration:env.STRIPE_PORTAL_CONFIGURATION});
   return json({url:session.url});
  }
  if(path!=='/api/billing/checkout')return json({error:'not_found'},404);
  let body;try{body=await readSmallJSON(request);}catch{return json({error:'invalid_body'},400);}
  if(!['pro','pro_plus'].includes(body.plan))return json({error:'invalid_plan'},400);
  let customer=await env.DB.prepare('SELECT * FROM billing_customers WHERE user_id=?').bind(user.id).first();
  if(!customer){
   const created=await stripe.customers.create({email:user.email,name:user.username},{idempotencyKey:'bpm:'+env.STRIPE_MODE+':customer:'+user.id});
   assertMode(created,env);
   await env.DB.prepare('INSERT INTO billing_customers(user_id,customer_id) VALUES(?,?) ON CONFLICT(user_id) DO NOTHING').bind(user.id,created.id).run();
   customer=await env.DB.prepare('SELECT * FROM billing_customers WHERE user_id=?').bind(user.id).first();
  }
  const subscriptions=await stripe.subscriptions.list({customer:customer.customer_id,status:'all',limit:100});
  if(subscriptions.has_more||subscriptions.data.some(s=>!['canceled','incomplete_expired'].includes(s.status)))return json({error:'existing_subscription',accountUrl:'/account'},409);
  let attempt=await env.DB.prepare("SELECT * FROM billing_checkouts WHERE user_id=? AND state IN('creating','open')").bind(user.id).first();
  if(attempt?.session_id){
   const session=await stripe.checkout.sessions.retrieve(attempt.session_id);assertMode(session,env);
   if(session.status==='open'){if(attempt.plan===body.plan)return json({url:session.url,plan:attempt.plan});await stripe.checkout.sessions.expire(session.id);await env.DB.prepare("UPDATE billing_checkouts SET state='expired' WHERE id=? AND state='open'").bind(attempt.id).run();attempt=null;}
   if(session.status==='complete')return json({error:'payment_processing',accountUrl:'/account'},409);
   if(attempt){await env.DB.prepare("UPDATE billing_checkouts SET state='expired' WHERE id=? AND state='open'").bind(attempt.id).run();attempt=null;}
  }
  if(attempt&&clock()-attempt.created_at>23*3600)return json({error:'checkout_needs_review'},409);
  if(!attempt){
   const created={id:crypto.randomUUID(),plan:body.plan,intro:body.plan==='pro'&&!customer.intro_used?1:0,created_at:clock(),expires_at:clock()+1800};
   try{await env.DB.prepare("INSERT INTO billing_checkouts(id,user_id,plan,customer_id,intro,created_at,expires_at,state) VALUES(?,?,?,?,?,?,?,'creating')").bind(created.id,user.id,created.plan,customer.customer_id,created.intro,created.created_at,created.expires_at).run();}catch(error){if(!String(error).includes('UNIQUE constraint'))throw error;}
   attempt=await env.DB.prepare("SELECT * FROM billing_checkouts WHERE user_id=? AND state IN('creating','open')").bind(user.id).first();
  }
  if(attempt.plan!==body.plan)return json({error:'checkout_plan_pending'},409);
  const prices=catalog(env);
  const session=await stripe.checkout.sessions.create({mode:'subscription',adaptive_pricing:{enabled:false},customer:customer.customer_id,client_reference_id:attempt.id,line_items:[{price:prices[attempt.plan].priceId,quantity:1}],...(attempt.intro?{discounts:[{coupon:prices.proIntroCoupon}]}:{}),expires_at:attempt.expires_at,success_url:origin+'/account?checkout=processing',cancel_url:origin+'/pricing?checkout=canceled',integration_identifier:'bpmchanger_'+attempt.id.replace(/[^a-z]/g,'').padEnd(8,'a').slice(-8)},{idempotencyKey:'bpm:'+env.STRIPE_MODE+':checkout:'+attempt.id});
  assertMode(session,env);
  await env.DB.prepare("UPDATE billing_checkouts SET session_id=?,state='open' WHERE id=? AND state='creating'").bind(session.id,attempt.id).run();
  return json({url:session.url,plan:attempt.plan});
 }catch(error){console.error('billing_request_failed',String(error?.code||error?.type||'unknown').replace(/[^a-zA-Z0-9_]/g,'').slice(0,80));return json({error:'billing_temporarily_unavailable'},503);}
}
export async function bindCheckout(env,stripe,sessionId){
 const session=await stripe.checkout.sessions.retrieve(sessionId);assertMode(session,env);
 const attempt=await env.DB.prepare('SELECT * FROM billing_checkouts WHERE session_id=?').bind(session.id).first();
 if(!attempt)throw new Error('checkout_not_bound');
 if(idOf(session.customer)!==attempt.customer_id||session.client_reference_id!==attempt.id||session.mode!=='subscription')throw new Error('checkout_mismatch');
 if(session.status==='expired'){await env.DB.prepare("UPDATE billing_checkouts SET state='expired' WHERE id=? AND state='open'").bind(attempt.id).run();return;}
 if(session.status!=='complete')return;
 const subscription=idOf(session.subscription);if(!subscription)throw new Error('subscription_missing');
 await env.DB.prepare("UPDATE billing_checkouts SET subscription_id=?,state='complete' WHERE id=? AND (subscription_id IS NULL OR subscription_id=?)").bind(subscription,attempt.id,subscription).run();
 // Checkout establishes ownership only. invoice.paid alone grants a period.
}
export async function grantInvoice(env,stripe,invoiceId){
 const invoice=await stripe.invoices.retrieve(invoiceId);assertMode(invoice,env);
 if(invoice.status!=='paid'||invoice.currency!=='usd'||invoice.amount_remaining!==0||invoice.amount_paid<=0||!['subscription_create','subscription_cycle'].includes(invoice.billing_reason))throw new Error('unsupported_invoice');
 const subscription=idOf(invoice.parent?.subscription_details?.subscription);
 const attempt=await env.DB.prepare('SELECT * FROM billing_checkouts WHERE subscription_id=?').bind(subscription||'').first();
 if(!attempt)throw new Error('subscription_not_bound_retry');
 if(idOf(invoice.customer)!==attempt.customer_id)throw new Error('customer_mismatch');
 const lines=await stripe.invoices.listLineItems(invoice.id,{limit:100});
 if(lines.has_more||lines.data.length!==1)throw new Error('unsupported_invoice_lines');
 const line=lines.data[0],plan=contract[attempt.plan],product=catalog(env)[attempt.plan];
 const details=line.parent?.subscription_item_details;
 if(line.quantity!==1||line.currency!=='usd'||line.pricing?.price_details?.price!==product.priceId||idOf(line.pricing?.price_details?.product)!==product.productId||details?.proration!==false||idOf(details?.subscription)!==subscription||line.amount!==plan.monthlyCents)throw new Error('invoice_line_mismatch');
 const expected=attempt.intro&&invoice.billing_reason==='subscription_create'?499:plan.monthlyCents;
 if(invoice.amount_paid!==expected||invoice.total!==expected||invoice.subtotal!==plan.monthlyCents)throw new Error('invoice_amount_mismatch');
 // Reject manually marked paid, credit-balance and unsupported payment-record
 // invoices: one actual successful Stripe payment must fund the exact invoice.
 const payments=await stripe.invoicePayments.list({invoice:invoice.id,status:'paid',limit:100});
 if(payments.has_more||payments.data.length!==1)throw new Error('unsupported_invoice_payments');
 const payment=payments.data[0];assertMode(payment,env);
 if(payment.amount_paid!==expected||payment.currency!=='usd'||idOf(payment.invoice)!==invoice.id||payment.payment.type!=='payment_intent')throw new Error('invoice_payment_mismatch');
 const intent=await stripe.paymentIntents.retrieve(idOf(payment.payment.payment_intent));assertMode(intent,env);
 if(intent.status!=='succeeded'||intent.amount_received!==expected||intent.currency!=='usd'||idOf(intent.customer)!==attempt.customer_id)throw new Error('payment_not_settled');
 const charge=await stripe.charges.retrieve(idOf(intent.latest_charge));assertMode(charge,env);
 if(!charge.paid||!charge.captured||charge.refunded||charge.amount_refunded||charge.disputed||idOf(charge.customer)!==attempt.customer_id)throw new Error('payment_at_risk');
 const {start,end}=line.period||{};
 if(!Number.isInteger(start)||!Number.isInteger(end)||end<=start||end-start>32*86400)throw new Error('invalid_period');
 const paidAt=invoice.status_transitions?.paid_at;if(!Number.isInteger(paidAt))throw new Error('missing_paid_time');
 await env.DB.batch([
  env.DB.prepare('INSERT INTO billing_periods(invoice_id,user_id,subscription_id,plan,starts_at,ends_at,paid_at,amount_paid) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(invoice_id) DO NOTHING').bind(invoice.id,attempt.user_id,subscription,attempt.plan,start,end,paidAt,invoice.amount_paid),
  env.DB.prepare('UPDATE billing_customers SET intro_used=1 WHERE user_id=? AND ?=1').bind(attempt.user_id,attempt.intro)
 ]);
}
async function webhook(request,env){
 if(request.method!=='POST')return json({error:'method_not_allowed'},405);
 if(!env.STRIPE_SECRET_KEY||!env.STRIPE_WEBHOOK_SECRET)return json({error:'webhook_unavailable'},503);
 if(Number(request.headers.get('Content-Length'))>1048576)return json({error:'body_too_large'},413);
 const reader=request.body?.getReader();if(!reader)return json({error:'invalid_body'},400);const chunks=[];let length=0;
 try{for(;;){const part=await reader.read();if(part.done)break;length+=part.value.length;if(length>1048576)return json({error:'body_too_large'},413);chunks.push(part.value);}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 const stripe=stripeClient(env);let event;
 try{event=await stripe.webhooks.constructEventAsync(new TextDecoder().decode(bytes),request.headers.get('stripe-signature')||'',env.STRIPE_WEBHOOK_SECRET,300,Stripe.createSubtleCryptoProvider());assertMode(event,env);}catch{return json({error:'invalid_signature'},400);}
 if(!BILLING_EVENTS.includes(event.type))return json({received:true});
 const done=await env.DB.prepare('SELECT processed_at FROM billing_events WHERE id=?').bind(event.id).first();if(done?.processed_at)return json({received:true});
 const resourceId=['charge.dispute.created','radar.early_fraud_warning.created'].includes(event.type)?idOf(event.data.object.charge):event.data.object.id;
 if(!resourceId)return json({error:'resource_missing'},500);
 await env.DB.prepare('INSERT INTO billing_events(id,type,resource_id,created_at) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(event.id,event.type,resourceId,clock()).run();
 try{await processEvent(env,stripe,{id:event.id,type:event.type,resource_id:resourceId});return json({received:true});}
 catch(error){console.error('billing_event_pending',event.id,String(error?.code||error?.message||'unknown').replace(/[^a-zA-Z0-9_]/g,'').slice(0,80));return json({error:'event_processing_pending'},500);}
} 
export async function processEvent(env,stripe,event){
 await env.DB.prepare('UPDATE billing_events SET last_attempt_at=? WHERE id=?').bind(clock(),event.id).run();
 if(event.type.startsWith('checkout.session.'))await bindCheckout(env,stripe,event.resource_id);
 else if(event.type==='invoice.paid')await grantInvoice(env,stripe,event.resource_id);
 else if(['charge.refunded','charge.dispute.created','radar.early_fraud_warning.created'].includes(event.type)){
  const charge=await stripe.charges.retrieve(event.resource_id);assertMode(charge,env);
  const customer=idOf(charge.customer);if(!customer)throw new Error('risk_customer_missing');
  console.warn('billing_review_required',event.id,event.type);
  await env.DB.prepare('INSERT INTO billing_reviews(event_id,customer_id,type,created_at) VALUES(?,?,?,?) ON CONFLICT(event_id) DO NOTHING').bind(event.id,customer,event.type,clock()).run();
 }
 // Lifecycle and failed invoices never grant access. Paid periods expire
 // without renewal; cancellation does not erase previously paid access.
 await env.DB.prepare('UPDATE billing_events SET processed_at=? WHERE id=?').bind(clock(),event.id).run();
}
export async function reconcileBilling(env){
 if(!env.STRIPE_SECRET_KEY||!env.STRIPE_WEBHOOK_SECRET)return;
 const stripe=stripeClient(env);
 const rows=await env.DB.prepare('SELECT id,type,resource_id FROM billing_events WHERE processed_at IS NULL ORDER BY COALESCE(last_attempt_at,0) ASC,created_at ASC LIMIT 20').all();
 for(const event of rows.results||[]){try{await processEvent(env,stripe,event);}catch{/* Durable pending row remains for the next run and operator review. */}}

}
