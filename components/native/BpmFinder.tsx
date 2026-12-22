'use client';
import {readDraft,writeDraft} from '@/lib/tool-session';
import UpgradeNotice from './UpgradeNotice';
import {useFileLimits} from '@/lib/use-file-limits';
import {checkAllowance,fileLimits,reserveFreeUse,FreeLimitError,type Reservation} from '@/lib/free-usage';
import { saveAudioTransfer } from '@/lib/audio-handoff';
import { useEffect, useRef, useState } from 'react';

export default function BpmFinder() {
  const displayedLimits=useFileLimits();
  const [limited,setLimited]=useState(false);
  const reservation=useRef<Reservation|null>(null);
  const [sending, setSending] = useState(false);
  const selected = useRef<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{name: string; bpm: number} | null>(null);
  const worker = useRef<Worker | null>(null);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [draftReady,setDraftReady]=useState(false);
  const [storageNote,setStorageNote]=useState('');
  useEffect(()=>{let active=true;const token=generation.current;void readDraft('finder').then(d=>{if(active&&generation.current===token&&d){selected.current=d.file;if(d.bpm)setResult({name:d.file.name,bpm:d.bpm});else setError('Your file was restored. Retry analysis to restart the interrupted task.');}}).catch(()=>{if(active)setStorageNote('Local recovery is unavailable in this browser.');}).finally(()=>{if(active)setDraftReady(true);});return()=>{active=false;};},[]);
  useEffect(()=>{if(!draftReady)return;const f=selected.current;if(f&&result)void writeDraft('finder',{file:f,bpm:result?.bpm}).catch(()=>setStorageNote('Could not save this file for recovery. Keep this page open.'));},[result,draftReady]);
  function cancel() { const held=reservation.current;reservation.current=null;if(held)void held().catch(()=>{});generation.current++; worker.current?.terminate(); worker.current = null; if (timer.current) clearTimeout(timer.current); timer.current = null; setBusy(false); }
  useEffect(() => () => { generation.current++; worker.current?.terminate();if(reservation.current)void reservation.current().catch(()=>{}); if (timer.current) clearTimeout(timer.current); }, []);
  async function analyze(file: File) {
    void writeDraft('finder',null).catch(()=>{});
    cancel(); const token = generation.current; setError(''); setLimited(false); setResult(null); selected.current=file; setBusy(true);
    let context: AudioContext | undefined;
    try {
      await checkAllowance('finder');if(token!==generation.current)return;const limits=await fileLimits();if(file.size>limits.maxBytes)throw new FreeLimitError('This file exceeds your plan’s file-size limit.');
      if (!file.size || !/\.(mp3|wav)$/i.test(file.name)) throw new Error('Choose a non-empty MP3 or PCM WAV.');
      const bytes = await file.arrayBuffer();
      if (token !== generation.current) return;
      context = new AudioContext();
      const audio = await context.decodeAudioData(bytes);
      if (token !== generation.current) return;
      if (!audio.length || audio.numberOfChannels > 2 || audio.duration < 5) throw new Error('Use a mono or stereo recording at least 5 seconds long.');
      if(audio.duration>limits.maxSeconds)throw new FreeLimitError('This recording exceeds your plan’s duration limit.');
      await writeDraft('finder',{file}).catch(()=>setStorageNote('Could not save this file for recovery. Keep this page open.'));
      if(token!==generation.current)return;
      const held=await reserveFreeUse('finder',{bytes:file.size,seconds:audio.duration});if(token!==generation.current){await held();return;}reservation.current=held;
      const samples = audio.getChannelData(0).slice(0, audio.sampleRate * 90);
      const engine = new Worker('/audio/tempo-worker.mjs', {type: 'module'}); worker.current = engine;
      const fail = () => { if (generation.current !== token) return; cancel(); setError('No steady beat found. Try a recording with a clearer, regular rhythm.'); };
      engine.onerror = fail;
      engine.onmessage = async ({data}) => {
        if (generation.current !== token) return;
        if (data.uncertain || !Number.isFinite(data.bpm) || data.bpm <= 0) { fail(); return; }
        try{await held.commit();}catch{fail();return;}
        await writeDraft('finder',{file,bpm:data.bpm}).catch(()=>setStorageNote('Could not save this result for recovery. Keep this page open.'));
        if(generation.current!==token)return;reservation.current=null;cancel(); setResult({name: file.name, bpm: data.bpm});
      };
      timer.current = setTimeout(fail, 30000);
      engine.postMessage({analyze: samples, sampleRate: audio.sampleRate}, [samples.buffer]);
    } catch (cause) { if (generation.current === token) { cancel();setLimited(cause instanceof FreeLimitError); setError(cause instanceof Error ? cause.message : 'Could not read this audio. Try another file.'); } }
    finally { if (context) void context.close().catch(() => {}); }
  }
  async function sample() {
    cancel(); const token = generation.current; selected.current=null; setBusy(true); setError(''); setResult(null);
    try { const response = await fetch('/audio/carefree-excerpt.wav'); if (!response.ok) throw new Error(); const blob = await response.blob(); if (generation.current === token) await analyze(new File([blob], 'Carefree.wav', {type:'audio/wav'})); }
    catch { if (generation.current === token) {setBusy(false); setError('Could not load the sample. Choose your own file instead.');} }
  }
  async function changeTempo() {
    if (!result || !selected.current || sending) return;
    setSending(true);setError('');
    try { const id=await saveAudioTransfer(selected.current,result.bpm);window.location.assign('/?audioTransfer='+encodeURIComponent(id)); }
    catch { setError('Could not transfer the file in this browser. Keep this page open and try again.');setSending(false); }
  }
  return <div className="finder-tool" aria-busy={busy}>
    <input ref={picker} type="file" accept=".mp3,.wav,audio/mpeg,audio/wav" className="tempo-file-input" aria-label="Choose audio to find BPM" onChange={e => {const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)void analyze(f);}} />
    {!busy && !result && <div className="tempo-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)void analyze(f);}}>
      {limited?<UpgradeNotice/>:<><button className="tempo-secondary" type="button" onClick={()=>picker.current?.click()}>Choose audio file</button>
      <p>Drop an MP3 or PCM WAV here. Your audio stays on your device.</p>
      <p>{displayedLimits?`Up to ${displayedLimits.maxBytes/1048576} MB · Up to ${displayedLimits.maxSeconds/60} minutes`:'Checking file limits…'} · Mono or stereo · At least 5 seconds</p></>}
    </div>}
    {busy && <section className="finder-processing" role="status"><h2>Finding the beat</h2><p>{selected.current?.name || 'Sample audio'}</p><progress aria-label="Analyzing audio"/><p>Reading and analyzing on your device…</p><button className="tempo-link" onClick={cancel}>Cancel</button><button className="tempo-link" onClick={()=>picker.current?.click()}>Change file</button></section>}
    {!busy && !result && !limited && <div className="finder-actions"><button className="tempo-link" type="button" onClick={()=>void sample()}>Try the sample track</button></div>}
    <p className="finder-credit">Sample: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037">Carefree</a> by Kevin MacLeod, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Excerpt trimmed to 20 seconds.</p>

    {storageNote && <p role="status">{storageNote}</p>}
    {draftReady&&selected.current&&!busy&&<p className="tool-draft-note">Local recovery lasts up to 30 minutes when browser storage is available.<button className="tempo-link" onClick={()=>{cancel();selected.current=null;setResult(null);setError('');setLimited(false);void writeDraft('finder',null).catch(()=>{});}}>Clear file</button>{!result&&<button className="tempo-link" onClick={()=>{if(selected.current)void analyze(selected.current);}}>Retry analysis</button>}</p>}
    {error && <p role="alert" className="tempo-error">{error}</p>}
    {result && <section className="tempo-result" aria-live="polite"><p>{result.name}</p><h2>{result.bpm} BPM</h2><p>Estimated tempo. If the beat feels twice as fast or slow, compare {Math.round(result.bpm / 2 * 10) / 10} or {result.bpm * 2} BPM.</p><p>Only the first 90 seconds are analyzed. Variable tempo, quiet openings and weak beats can affect the estimate.</p><div className="finder-actions"><button type="button" className="ss-primary" disabled={sending} onClick={()=>void changeTempo()}>{sending ? 'Opening Changer…' : 'Change tempo'}</button><button className="tempo-link" disabled={sending} onClick={()=>picker.current?.click()}>Change file</button></div><p>Your file and estimated BPM will carry over automatically.</p></section>}
  </div>;
}
