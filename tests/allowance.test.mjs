import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkAllowance,FreeLimitError} from '../lib/free-usage.ts';
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
Object.defineProperty(globalThis,'navigator',{value:{locks:{request:async(k,f)=>f()}},configurable:true});
test('early allowance check blocks exhausted account without reserving or consuming',async()=>{globalThis.fetch=async()=>Response.json({signedIn:true,access:{limits:{finder:1,changer:1},usage:{finder:1}}});await assert.rejects(checkAllowance('finder'),FreeLimitError);await checkAllowance('changer');assert.equal(store.size,0);});
test('anonymous UTC day exhaustion and rollover do not consume quota',async()=>{globalThis.fetch=async()=>Response.json({signedIn:false});const day=new Date().toISOString().slice(0,10);store.set('bpm-free-finder',JSON.stringify({day,used:1}));await assert.rejects(checkAllowance('finder'),FreeLimitError);store.set('bpm-free-finder',JSON.stringify({day:'2000-01-01',used:1}));await checkAllowance('finder');assert.equal(JSON.parse(store.get('bpm-free-finder')).used,0);});
test('unknown account status blocks early file work',async()=>{globalThis.fetch=async()=>new Response('',{status:503});await assert.rejects(checkAllowance('changer'),/check your allowance/);});
