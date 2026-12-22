import {currentUser,json,sameOrigin} from './auth.mjs';
export const PLANS={free:{finder:1,changer:1,maxBytes:10485760,maxSeconds:180},pro:{finder:300,changer:100,maxBytes:104857600,maxSeconds:1200},pro_plus:{finder:1000,changer:400,maxBytes:209715200,maxSeconds:3600}};
export const clock=()=>Math.floor(Date.now()/1000);
export async function entitlement(env,userId){
 const time=clock();
 const period=await env.DB.prepare(`SELECT p.* FROM billing_periods p JOIN billing_customers c ON c.user_id=p.user_id
 WHERE p.user_id=? AND p.starts_at<=? AND p.ends_at>? AND p.revoked=0
 AND NOT EXISTS(SELECT 1 FROM billing_reviews r WHERE r.customer_id=c.customer_id AND r.resolved_at IS NULL)
 ORDER BY p.starts_at DESC LIMIT 1`).bind(userId,time,time).first();
 const plan=period?.plan||'free',bucket=period?.invoice_id||'free:'+new Date().toISOString().slice(0,10);
 const usage=await env.DB.prepare("SELECT tool,COUNT(*) AS used FROM processing_jobs WHERE user_id=? AND bucket=? AND status='success' GROUP BY tool").bind(userId,bucket).all();
 return {plan,bucket,limits:PLANS[plan],endsAt:period?.ends_at||null,usage:Object.fromEntries((usage.results||[]).map(x=>[x.tool,x.used]))};
}
export async function readSmallJSON(request,max=4096){
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))throw new Error('invalid_body');
 const reader=request.body?.getReader();if(!reader)throw new Error('invalid_body');let count=0,text='';const decoder=new TextDecoder();
 try{for(;;){const next=await reader.read();if(next.done)break;count+=next.value.byteLength;if(count>max)throw new Error('body_too_large');text+=decoder.decode(next.value,{stream:true});}return JSON.parse(text+decoder.decode());}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
export async function handleUsage(request,env){
 const path=new URL(request.url).pathname,user=await currentUser(request,env);if(!user)return json({error:'sign_in_required'},401);
 if(request.method==='GET'&&path==='/api/account'){
  const access=await entitlement(env,user.id);
  const history=await env.DB.prepare("SELECT id,tool,CASE WHEN status='running' AND expires_at<=? THEN 'expired' ELSE status END AS status,created_at,completed_at FROM processing_jobs WHERE user_id=? ORDER BY created_at DESC LIMIT 50").bind(clock(),user.id).all();
  return json({access,history:history.results||[]});
 }
 if(request.method!=='POST')return json({error:'method_not_allowed'},405);
 if(!sameOrigin(request))return json({error:'origin_not_allowed'},403);
 const rate=await env.AUTH_RATE_LIMITER.limit({key:'usage:'+user.id});if(!rate.success)return json({error:'rate_limited'},429);
 let body;try{body=await readSmallJSON(request);}catch{return json({error:'invalid_body'},400);}
 const time=clock();
 if(path==='/api/usage/reserve'){
  if(!['finder','changer'].includes(body.tool)||!Number.isSafeInteger(body.bytes)||body.bytes<=0||!Number.isFinite(body.seconds)||body.seconds<=0)return json({error:'invalid_file'},400);
  const access=await entitlement(env,user.id),limit=access.limits;
  if(body.bytes>limit.maxBytes||body.seconds>limit.maxSeconds)return json({error:'file_limit',plan:access.plan},422);
  // The count and insertion share one SQL statement. The partial unique index
  // also enforces one active task across both tools and concurrent requests.
  await env.DB.prepare("UPDATE processing_jobs SET status='expired',completed_at=? WHERE user_id=? AND status='running' AND expires_at<=?").bind(time,user.id,time).run();
  const running=await env.DB.prepare("SELECT id FROM processing_jobs WHERE user_id=? AND status='running'").bind(user.id).first();if(running)return json({error:'task_running'},409);
  const id=crypto.randomUUID();
  try{
   const row=await env.DB.prepare(`INSERT INTO processing_jobs(id,user_id,tool,bucket,status,created_at,expires_at,bytes,seconds)
   SELECT ?,?,?,?,'running',?,?,?,? WHERE
   (SELECT COUNT(*) FROM processing_jobs WHERE user_id=? AND tool=? AND bucket=? AND status IN('success','running'))<?
   RETURNING id`).bind(id,user.id,body.tool,access.bucket,time,time+7200,body.bytes,body.seconds,user.id,body.tool,access.bucket,limit[body.tool]).first();
   return row?json({id}):json({error:'quota_limit',plan:access.plan},429);
  }catch(error){if(String(error).includes('UNIQUE constraint'))return json({error:'task_running'},409);throw error;}
 }
 if(path==='/api/usage/settle'){
  if(typeof body.id!=='string'||!['success','failed'].includes(body.status))return json({error:'invalid_body'},400);
  const row=await env.DB.prepare('SELECT * FROM processing_jobs WHERE id=? AND user_id=?').bind(body.id,user.id).first();
  if(!row)return json({error:'not_found'},404);
  if(row.status===body.status)return json({ok:true});
  if(row.status!=='running'||row.expires_at<=time)return json({error:'reservation_expired'},409);
  const result=await env.DB.prepare("UPDATE processing_jobs SET status=?,completed_at=? WHERE id=? AND user_id=? AND status='running' AND expires_at>? RETURNING id").bind(body.status,time,body.id,user.id,time).first();
  return result?json({ok:true}):json({error:'reservation_expired'},409);
 }
 return json({error:'not_found'},404);
}
