// Local-preview guard only. Browser storage is not trusted subscription metering.
export const FREE_MAX_BYTES = 10 * 1024 * 1024;
export const FREE_MAX_SECONDS = 180;
type Tool = 'finder' | 'changer';
type Ledger = { day: string; used: number; reservation?: { id: string; expires: number } };
export class FreeLimitError extends Error {}
export async function reserveFreeUse(tool: Tool): Promise<Reservation> {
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
