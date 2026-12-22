'use client';
import {useEffect,useState} from 'react';
import {startCheckout,type PaidPlan} from '@/lib/checkout';
export default function PurchaseButton({plan}:{plan:PaidPlan}){
 const [enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{void fetch('/api/billing/config',{cache:'no-store'}).then(r=>r.ok?r.json():{enabled:false}).then(x=>setEnabled(x.enabled===true)).catch(()=>{});},[]);
 if(!enabled)return <p className="plan-unavailable">Checkout is temporarily unavailable. Please try again shortly.</p>;
 return <><button className="ss-primary" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await startCheckout(plan);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>{busy?'Opening checkout…':'Choose '+(plan==='pro'?'Pro':'Pro+')}</button>{error&&<p role="alert">{error}</p>}</>;
}
