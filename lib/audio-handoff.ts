// One-use, expiring local transfer. File bytes never enter the URL or server.
const DB = 'bpm-tool-transfer';
const STORE = 'files';
const TTL = 10 * 60 * 1000;
type Transfer = { id: string; file: File; bpm: number; expires: number };
function open(): Promise<IDBDatabase> {
 return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
}
export async function saveAudioTransfer(file:File,bpm:number):Promise<string> {
 const db=await open();const id=crypto.randomUUID();
 try {await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');const store=tx.objectStore(STORE);const cursor=store.openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c){if(c.value.expires<Date.now())c.delete();c.continue();}};store.put({id,file,bpm,expires:Date.now()+TTL});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});return id;} finally {db.close();}
}
export async function takeAudioTransfer(id:string):Promise<Transfer|null> {
 const db=await open();
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');const store=tx.objectStore(STORE);let value:Transfer|null=null;const r=store.get(id);r.onsuccess=()=>{value=r.result??null;store.delete(id);};tx.oncomplete=()=>resolve(value&&value.expires>Date.now()&&value.file instanceof Blob&&Number.isFinite(value.bpm)?value:null);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
}
