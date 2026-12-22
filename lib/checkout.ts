export type PaidPlan='pro'|'pro_plus';
const KEY='bpm-purchase-intent';
export function rememberPurchase(plan:PaidPlan){sessionStorage.setItem(KEY,JSON.stringify({plan,at:Date.now()}));}
export function pendingPurchase():PaidPlan|null{try{const p=JSON.parse(sessionStorage.getItem(KEY)||'null');return p&&['pro','pro_plus'].includes(p.plan)&&Date.now()-p.at<1800000?p.plan:null;}catch{return null;}}
export async function startCheckout(plan:PaidPlan){
 rememberPurchase(plan);
 const r=await fetch('/api/billing/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plan})});
 const data=await r.json();
 if(r.status===401){window.dispatchEvent(new Event('bpm-sign-in'));return;}
 if(!r.ok){if(data.accountUrl){sessionStorage.removeItem(KEY);window.location.assign('/account?billing='+encodeURIComponent(data.error));return;}throw new Error(data.error==='checkout_plan_pending'?'Your previous checkout is still being prepared. Please retry in a moment.':data.error==='checkout_needs_review'?'Your earlier checkout needs review. Contact support@bpmchanger.com before trying again.':'Checkout is temporarily unavailable. Please try again.');}
 if(data.plan!==plan)throw new Error('The selected plan changed. Please choose your plan again.');
 const url=new URL(data.url);if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com')throw new Error('Could not open secure checkout.');
 sessionStorage.removeItem(KEY);window.location.assign(url.href);
}
