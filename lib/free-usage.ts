// Anonymous Free uses browser storage; authenticated accounts use the server ledger.
export const FREE_MAX_BYTES = 10 * 1024 * 1024;
export const FREE_MAX_SECONDS = 180;
type Tool = 'finder' | 'changer';
type Ledger = { day: string; used: number; reservation?: { id: string; expires: number } };
export class FreeLimitError extends Error {}
export type FileLimits={maxBytes:number;maxSeconds:number};
export async function fileLimits():Promise<FileLimits>{
 const r=await fetch('/api/auth/me',{cache:'no-store'});if(!r.ok)throw new Error('Account limits are temporarily unavailable. Please retry.');
 const data=await r.json();return data.signedIn?data.access.limits:{maxBytes:FREE_MAX_BYTES,maxSeconds:FREE_MAX_SECONDS};
}
// Early UX check only; reservation below remains the authoritative atomic guard.
export async function checkAllowance(tool:Tool):Promise<void>{
 const r=await fetch('/api/auth/me',{cache:'no-store'});if(!r.ok)throw new Error('Could not check your allowance. Please retry.');
 const me=await r.json();
 if(me.signedIn){if((me.access.usage[tool]||0)>=me.access.limits[tool])throw new FreeLimitError('Your '+(tool==='finder'?'BPM Finder':'BPM Changer')+' allowance is used.');}
 else await update(tool,state=>{if(state.used>=1)throw new FreeLimitError('Your free '+(tool==='finder'?'BPM Finder':'BPM Changer')+' use is finished for today.');});
}
export async function reserveFreeUse(tool: Tool,file:{bytes:number;seconds:number}): Promise<Reservation> {
 const me=await fetch('/api/auth/me',{cache:'no-store'});if(!me.ok)throw new Error('Could not verify your allowance. Please retry.');
 const account=await me.json();
 if(account.signedIn){
  const r=await fetch('/api/usage/reserve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tool,...file})});
  const data=await r.json();if(!r.ok){if(['file_limit','quota_limit'].includes(data.error))throw new FreeLimitError('Your current plan limit has been reached.');throw new Error(data.error==='task_running'?'Another task is running. Finish or cancel it first.':'Could not reserve your allowance. Please retry.');}
  let done=false;const finish=async(status:'success'|'failed')=>{if(done)return;const settled=await fetch('/api/usage/settle',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:data.id,status})});if(!settled.ok)throw new Error('Could not confirm this result. Please retry.');done=true;};
  return Object.assign(()=>finish('failed'),{commit:()=>finish('success'),id:data.id});
 }

 const id=crypto.randomUUID();
 await update(tool, state=>{
   if(state.used>=1 || state.reservation) throw new FreeLimitError('Your free '+(tool==='finder'?'BPM Finder':'BPM Changer')+' processing has been used or is running today.');
   state.reservation={id,expires:Date.now()+10*60*1000};
 });
 let done=false;
 const finish=async(success:boolean)=>{if(done)return;await update(tool,state=>{if(state.reservation?.id===id){delete state.reservation;if(success)state.used++;}});done=true;};
 const release=()=>finish(false);
 return Object.assign(release,{commit:()=>finish(true),id});
}
export type Reservation = (()=>Promise<void>) & {commit:()=>Promise<void>;id:string};
async function update(tool:Tool, mutate:(state:Ledger)=>void) {
 if(!navigator.locks) throw new Error('Usage tracking is unavailable in this browser. Try a supported browser.');
 return navigator.locks.request('bpm-free-'+tool,async()=>{
 const key='bpm-free-'+tool, day=new Date().toISOString().slice(0,10);
 let state:Ledger={day,used:0};
 try {const raw=localStorage.getItem(key);if(raw){const saved=JSON.parse(raw);if(saved.day===day&&Number.isInteger(saved.used)&&saved.used>=0)state=saved;}}
 catch {throw new Error('Enable browser storage to use the free tools.');}
 if(state.reservation && state.reservation.expires<Date.now())delete state.reservation;
 mutate(state);localStorage.setItem(key,JSON.stringify(state));
 });
}
