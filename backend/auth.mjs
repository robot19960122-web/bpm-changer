import {createRemoteJWKSet,jwtVerify} from 'jose';
const googleKeys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const SESSION='__Host-bpm_session',NONCE='__Host-bpm_nonce';
const now=()=>Math.floor(Date.now()/1000);
const random=()=>crypto.randomUUID()+crypto.randomUUID();
export const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
const cookie=(request,name)=>(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1);
const setCookie=(name,value,seconds)=>`${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`;
async function hash(value){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function currentUser(request,env){const token=cookie(request,SESSION);if(!token||token.length>200)return null;return env.DB.prepare('SELECT u.id,u.username,u.email,u.avatar_url,u.created_at,u.last_login_at,u.login_count FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(await hash(token),now()).first();}
export function sameOrigin(request){return request.headers.get('Origin')===new URL(request.url).origin;}
export async function handleAuth(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/auth/config'||path==='/api/auth/google'){
  try{const limit=await env.AUTH_RATE_LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});if(!limit.success)return json({error:'rate_limited'},429,{'Retry-After':'60'});}catch{return json({error:'authentication_unavailable'},503);}
 }

 if(request.method==='GET'&&path==='/api/auth/config'){
  if(!env.GOOGLE_CLIENT_ID)return json({configured:false,reason:'Google sign-in is not configured.'});
  const nonce=random();const id=await hash(nonce);await env.DB.batch([env.DB.prepare('DELETE FROM auth_challenges WHERE expires_at<?').bind(now()),env.DB.prepare('DELETE FROM auth_sessions WHERE expires_at<?').bind(now()),env.DB.prepare('INSERT INTO auth_challenges(id,expires_at) VALUES (?,?)').bind(id,now()+600)]);
  return json({configured:true,clientId:env.GOOGLE_CLIENT_ID,nonce},200,{'Set-Cookie':setCookie(NONCE,nonce,600)});
 }
 if(request.method==='GET'&&path==='/api/auth/me'){
  const user=await currentUser(request,env);if(!user)return json({signedIn:false});
  const {entitlement}=await import('./entitlements.mjs');const access=await entitlement(env,user.id);
  return json({signedIn:true,user:{id:user.id,name:user.username,email:user.email,picture:user.avatar_url},plan:access.plan,subscription:access.plan!=='free',access});
 }
 if(request.method!=='POST')return json({error:'method_not_allowed'},405);
 if(!sameOrigin(request))return json({error:'origin_not_allowed'},403);
 if(path==='/api/auth/logout'){
  const token=cookie(request,SESSION);if(token)await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await hash(token)).run();return json({ok:true},200,{'Set-Cookie':setCookie(SESSION,'',0)});
 }
 if(path!=='/api/auth/google')return json({error:'not_found'},404);
 if(!env.GOOGLE_CLIENT_ID)return json({error:'google_not_configured'},503);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'unsupported_media_type'},415);
 let text='';const reader=request.body?.getReader();let size=0;
 if(reader){const decoder=new TextDecoder();try{for(;;){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;if(size>16384)return json({error:'body_too_large'},413);text+=decoder.decode(next.value,{stream:true});}text+=decoder.decode();}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}}

 let input;try{input=JSON.parse(text);}catch{return json({error:'invalid_body'},400);}
 const nonce=cookie(request,NONCE);if(!nonce)return json({error:'login_expired'},401);
 let payload;
 try{({payload}=await jwtVerify(input.credential,googleKeys,{issuer:['https://accounts.google.com','accounts.google.com'],audience:env.GOOGLE_CLIENT_ID,algorithms:['RS256'],maxTokenAge:'10m'}));}catch{return json({error:'invalid_google_credential'},401);}
 if(payload.nonce!==nonce||payload.email_verified!==true||typeof payload.sub!=='string'||!payload.sub||typeof payload.email!=='string')return json({error:'invalid_google_identity'},401);
 const challenge=await hash(nonce);
 const consumed=await env.DB.prepare('DELETE FROM auth_challenges WHERE id=? AND expires_at>? RETURNING id').bind(challenge,now()).first();
 if(!consumed)return json({error:'login_expired'},401);
 const id=crypto.randomUUID(),time=now(),token=random(),tokenHash=await hash(token);
 const name=typeof payload.name==='string'?payload.name.slice(0,200):payload.email.split('@')[0].slice(0,200);
 const avatar=typeof payload.picture==='string'&&payload.picture.startsWith('https://')?payload.picture.slice(0,2048):null;
 await env.DB.batch([
  env.DB.prepare('INSERT INTO users(id,google_sub,username,email,email_verified,avatar_url,created_at,updated_at,last_login_at,login_count) VALUES (?,?,?,?,1,?,?,?,?,1) ON CONFLICT(google_sub) DO UPDATE SET username=excluded.username,email=excluded.email,avatar_url=excluded.avatar_url,updated_at=excluded.updated_at,last_login_at=excluded.last_login_at,login_count=users.login_count+1').bind(id,payload.sub,name,payload.email,avatar,time,time,time),
  env.DB.prepare('INSERT INTO user_login_events(id,user_id,created_at,method) SELECT ?,id,?,? FROM users WHERE google_sub=?').bind(challenge,time,input.method==='google_one_tap'?'google_one_tap':'google_button',payload.sub),
  env.DB.prepare('INSERT INTO auth_sessions(token_hash,user_id,created_at,expires_at) SELECT ?,id,?,? FROM users WHERE google_sub=?').bind(tokenHash,time,time+30*86400,payload.sub)
 ]);
 const headers=new Headers({'Content-Type':'application/json','Cache-Control':'no-store'});headers.append('Set-Cookie',setCookie(SESSION,token,30*86400));headers.append('Set-Cookie',setCookie(NONCE,'',0));return new Response(JSON.stringify({ok:true}),{headers});
}
