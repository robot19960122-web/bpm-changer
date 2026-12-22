'use client';
import {useEffect,useRef,useState} from 'react';
import {pendingPurchase,startCheckout} from '@/lib/checkout';
type User={id:string;name:string;email:string;picture?:string};
type GoogleAPI={accounts:{id:{initialize:(options:Record<string,unknown>)=>void;renderButton:(element:HTMLElement,options:Record<string,unknown>)=>void;prompt:()=>void;cancel:()=>void;disableAutoSelect:()=>void}}};
declare global{interface Window{google?:GoogleAPI}}
let scriptPromise:Promise<void>|undefined;
function loadGoogle(){return scriptPromise??=new Promise<void>((resolve,reject)=>{if(window.google){resolve();return;}const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>resolve();s.onerror=()=>{scriptPromise=undefined;reject(new Error('Google could not load. Please try again.'));};document.head.append(s);});}
export default function GoogleSignIn(){
 const [user,setUser]=useState<User|null>(null),[open,setOpen]=useState(false),[busy,setBusy]=useState(true),[error,setError]=useState(''),[ready,setReady]=useState(false),[notice,setNotice]=useState(false);
 const dialog=useRef<HTMLElement>(null);
 const button=useRef<HTMLDivElement>(null);const apiReady=useRef(false);
 useEffect(()=>{let active=true;void(async()=>{
  try{const me=await(await fetch('/api/auth/me',{cache:'no-store'})).json();if(!active)return;if(me.signedIn){setUser(me.user);setBusy(false);const plan=pendingPurchase();if(plan)await startCheckout(plan);return;}
   const config=await(await fetch('/api/auth/config',{cache:'no-store'})).json();if(!active)return;if(!config.configured){setError('Sign-in setup is in progress.');setBusy(false);return;}
   await loadGoogle();if(!active)return;
   window.google!.accounts.id.initialize({client_id:config.clientId,nonce:config.nonce,use_fedcm_for_prompt:true,use_fedcm_for_button:true,auto_select:false,callback:async(data:{credential:string;select_by?:string})=>{
    setBusy(true);setError('');try{const r=await fetch('/api/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential:data.credential,method:data.select_by==='btn'||data.select_by==='btn_confirm'?'google_button':'google_one_tap'})});if(!r.ok)throw new Error('Could not sign in. Reload this page and try again.');window.location.reload();}catch(e){setBusy(false);setError((e as Error).message);}
   }});apiReady.current=true;setReady(true);setBusy(false);let dismissed=false;try{dismissed=sessionStorage.getItem('bpm-google-dismissed')==='1';}catch{}if(!dismissed){setNotice(true);window.google!.accounts.id.prompt();}
  }catch{if(active){setError('Sign-in is temporarily unavailable. Please try again.');setBusy(false);}}
 })();return()=>{active=false;window.google?.accounts.id.cancel();};},[]);
 useEffect(()=>{const show=()=>setOpen(true);window.addEventListener('bpm-sign-in',show);return()=>window.removeEventListener('bpm-sign-in',show);},[]);
 useEffect(()=>{
  if(!open)return;const previous=document.activeElement as HTMLElement|null;
  const first=dialog.current?.querySelector<HTMLElement>('button');first?.focus();
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);return;}if(event.key==='Tab'){const items=[...(dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],[tabindex="0"]')??[])];const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}};
  document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);previous?.focus();};
 },[open]);
 useEffect(()=>{if(open&&ready&&button.current&&apiReady.current)window.google!.accounts.id.renderButton(button.current,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'rectangular',width:280});},[open,ready]);
 if(user)return <><span role="status">{error}</span><a className="account-avatar" href="/account" aria-label="Account">{(user.name||user.email).charAt(0).toUpperCase()}</a></>;
 return <>{notice&&!open&&<aside className="one-tap-notice"><p>Continuing with Google means you agree to our <a href="/terms">Terms</a> and have read our <a href="/privacy">Privacy Policy</a>.</p><button aria-label="Dismiss Google sign-in notice" onClick={()=>{setNotice(false);try{sessionStorage.setItem('bpm-google-dismissed','1');}catch{}window.google?.accounts.id.cancel();}}>Dismiss</button></aside>}<button className="sign-in-trigger" disabled={busy} onClick={()=>setOpen(true)}>{busy?'Loading…':'Sign in'}</button>{open&&<div className="login-overlay"><section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="signin-heading" className="login-dialog"><button className="login-close" aria-label="Close sign in" onClick={()=>setOpen(false)}>Close</button><h2 id="signin-heading">Sign in to BPM Changer</h2><div ref={button}/>{error&&<p role="alert">{error}</p>}<p>By continuing, you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p></section></div>}</>;
}
