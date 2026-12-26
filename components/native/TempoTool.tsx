"use client";

import {readDraft,writeDraft} from '@/lib/tool-session';
import UpgradeNotice from './UpgradeNotice';
import {useFileLimits} from '@/lib/use-file-limits';
import {checkAllowance,fileLimits,reserveFreeUse,FreeLimitError,type Reservation} from '@/lib/free-usage';
import { takeAudioTransfer } from '@/lib/audio-handoff';
import { useEffect, useRef, useState } from 'react';
import { ToolFrame, PrimaryAction } from '@/components/Layout';
import { formatMessage, type UiStrings } from '@/lib/ui-strings';

type Source = { bytes:number; name: string; buffer: AudioBuffer; url: string };
type Result = { url: string; seconds: number; original: number; target: number; peaks: Float32Array };
const duration = (seconds: number) => { const n = Math.round(seconds || 0); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

export function TempoTool({ t }: { t: UiStrings }) {
  const displayedLimits=useFileLimits();
  const [limited,setLimited]=useState(false);
  const reservation=useRef<Reservation|null>(null);
  const [source, setSource] = useState<Source>();
  const [result, setResult] = useState<Result>();
  const [original, setOriginal] = useState('');
  const [target, setTarget] = useState('');
  const [stage, setStage] = useState<'sample'|'read'|'analyze'|'stretch'|'write'>();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [compare, setCompare] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [estimated, setEstimated] = useState(false);
  const bpmEdited = useRef({ original: false, target: false });
  const picker = useRef<HTMLInputElement>(null);
  const originalInput = useRef<HTMLInputElement>(null);
  const targetInput = useRef<HTMLInputElement>(null);
  const media = useRef<HTMLAudioElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | null>(null);
  const generation = useRef(0);
  const urls = useRef({source: '', result: ''});
  const fileRef=useRef<File|null>(null),resultBlob=useRef<Blob|undefined>(undefined);
  const [draftReady,setDraftReady]=useState(false),[storageNote,setStorageNote]=useState('');
  useEffect(()=>{let active=true;const token=generation.current;
    if(new URL(window.location.href).searchParams.has('audioTransfer')){setDraftReady(true);return;}
    void readDraft('changer').then(async d=>{if(!d||!active||token!==generation.current)return;const context=new AudioContext();try{const buffer=await context.decodeAudioData(await d.file.arrayBuffer());if(!active||token!==generation.current)return;fileRef.current=d.file;urls.current.source=URL.createObjectURL(d.file);setSource({bytes:d.file.size,name:d.file.name,buffer,url:urls.current.source});bpmEdited.current={original:true,target:true};setOriginal(d.original||'');setTarget(d.target||'');if(d.output&&d.seconds&&d.resultOriginal&&d.resultTarget){resultBlob.current=d.output;urls.current.result=URL.createObjectURL(d.output);setResult({url:urls.current.result,seconds:d.seconds,original:d.resultOriginal,target:d.resultTarget,peaks:new Float32Array()});}}finally{void context.close();}}).catch(()=>{if(active)setStorageNote('Could not restore the previous file. Choose it again.');}).finally(()=>{if(active)setDraftReady(true);});return()=>{active=false;};
  },[]);
  useEffect(()=>{if(!draftReady||!fileRef.current)return;const save=()=>{if(fileRef.current)void writeDraft('changer',{file:fileRef.current,original,target,output:result?resultBlob.current:undefined,seconds:result?.seconds,resultOriginal:result?.original,resultTarget:result?.target}).catch(()=>setStorageNote('Could not save this file for recovery. Keep this page open.'));};const timer=setTimeout(save,150);window.addEventListener('pagehide',save);return()=>{clearTimeout(timer);window.removeEventListener('pagehide',save);};},[source,result,original,target,draftReady]);
  useEffect(() => {
    const url=new URL(window.location.href);const id=url.searchParams.get('audioTransfer');
    if (!id) return;
    url.searchParams.delete('audioTransfer');window.history.replaceState(null,'',url.pathname+url.search+url.hash);
    void takeAudioTransfer(id).then(async transfer=>{
      if (!transfer) {setError('This file transfer expired. Please choose the file again.');return;}
      // Mark both fields edited so automatic estimation cannot overwrite the carried BPM.
      bpmEdited.current={original:true,target:true};setOriginal(String(transfer.bpm));setTarget(String(transfer.bpm));
      await load(transfer.file);
    }).catch(()=>setError('Could not open the transferred file. Please choose it again.'));
  }, []);
  useEffect(() => () => { generation.current++; worker.current?.terminate();if(reservation.current)void reservation.current().catch(()=>{}); Object.values(urls.current).forEach(url => URL.revokeObjectURL(url)); }, []);
  useEffect(() => {
    if (result && output.current && output.current.getBoundingClientRect().bottom > window.innerHeight) output.current.scrollIntoView({ block: 'nearest' });
  }, [result]);

  function cancel() {
    const held=reservation.current;reservation.current=null;if(held)void held().catch(()=>{});
    generation.current++;
    worker.current?.terminate(); worker.current = null;
    setStage(undefined);
  }
  function invalidate() {
    media.current?.pause();
    URL.revokeObjectURL(urls.current.result); urls.current.result = '';
    resultBlob.current=undefined;setResult(undefined); setPlaying(false); setPosition(0); setCompare(false); setError('');setLimited(false);
  }
  function clearPreviousTempos() {
    if (!source) return;
    bpmEdited.current = { original: false, target: false };
    setOriginal(''); setTarget(''); setEstimated(false);
  }
  async function load(file: File, replacing = Boolean(source)) {
    if (replacing) clearPreviousTempos();
    fileRef.current=null;void writeDraft('changer',null).catch(()=>{});
    cancel(); invalidate();
    URL.revokeObjectURL(urls.current.source); urls.current.source = '';
    setSource(undefined);
    const token = generation.current;
    setStage('read'); setProgress(5);
    let context: AudioContext | undefined;
    let buffer: AudioBuffer;
    try {
      await checkAllowance('changer');if(token!==generation.current)return;const limits=await fileLimits();if(file.size>limits.maxBytes)throw new FreeLimitError('This file exceeds your plan’s file-size limit.');
      if (!/\.(mp3|wav)$/i.test(file.name)) throw new Error('format');
      const bytes = await file.arrayBuffer();
      if (token !== generation.current) return;
      context = new AudioContext();
      buffer = await context.decodeAudioData(bytes);
      if (token !== generation.current) return;
      if(buffer.duration>limits.maxSeconds)throw new FreeLimitError('This recording exceeds your plan’s duration limit.');
      if (!buffer.length || buffer.numberOfChannels > 2) throw new Error('format');
    } catch (cause) {
      if (token === generation.current) {
        setStage(undefined);
        setLimited(cause instanceof FreeLimitError);setError(cause instanceof FreeLimitError ? cause.message : t.toolFileError);
      }
      return;
    } finally { if (context) void context.close().catch(() => {}); }
    fileRef.current=file;
    urls.current.source = URL.createObjectURL(file);
    setSource({ bytes:file.size, name: file.name, buffer, url: urls.current.source });
    setStage('analyze'); setProgress(16);
    try {
      const analyzer = new Worker('/audio/tempo-worker.mjs', { type: 'module' });
      worker.current = analyzer;
      const finish = (bpm?: number) => {
        if (token !== generation.current) return;
        analyzer.terminate(); worker.current = null;
        if (bpm) {
          if (!bpmEdited.current.original) { setOriginal(String(bpm)); setEstimated(true); }
          if (!bpmEdited.current.target) setTarget(String(bpm));
        }
        setStage(undefined);
      };
      analyzer.onmessage = ({data}) => finish(data.bpm);
      analyzer.onerror = () => finish();
      const channel = buffer.getChannelData(0).slice(0, 90 * buffer.sampleRate);
      analyzer.postMessage({ analyze: channel, sampleRate: buffer.sampleRate }, [channel.buffer]);
    } catch { setStage(undefined); }
  }

  async function loadExample() {
    cancel(); invalidate();
    const token = generation.current;
    clearPreviousTempos();
    setStage('sample'); setProgress(0);
    try {
      const response = await fetch('/audio/carefree-excerpt.wav');
      if (!response.ok) throw new Error();
      const bytes = await response.blob();
      if (token !== generation.current) return;
      await load(new File([bytes], 'Carefree.wav', { type: 'audio/wav' }), false);
    } catch {
      if (token !== generation.current) return;
      setStage(undefined); setError(t.toolExampleError);
    }
  }

  const valid = (value: string) => Number(value) >= 1 && Number(value) <= 999;
  const ratio = Number(target) / Number(original);
  const ready = Boolean(source && valid(original) && valid(target));
  async function renderTempo() {
    if (stage) return;
    if (!source) { picker.current?.click(); return; }
    if (!valid(original) || !valid(target)) {
      setError(t.toolBpmError);
      (!valid(original) ? originalInput : targetInput).current?.focus(); return;
    }
    invalidate();
    setStage('stretch'); setProgress(20);
    const token = ++generation.current;
    const fail = () => { if (token === generation.current) { cancel(); setError(t.toolRenderError); } };
    try {
      const held=await reserveFreeUse('changer',{bytes:source.bytes,seconds:source.buffer.duration});if(token!==generation.current){await held();return;}reservation.current=held;
      const engine = new Worker('/audio/tempo-worker.mjs', { type: 'module' });
      worker.current = engine;
      engine.onerror = fail;
      engine.onmessage = async ({ data }) => {
        if (token !== generation.current) return;
        if (data.error) { fail(); return; }
        if (typeof data.progress === 'number') {
          setProgress(Math.min(99, 20 + Math.round(data.progress * 0.79)));
          if (data.stage === 'write') setStage('write');
        }
        if (data.wav) {
          try{await held.commit();}catch{fail();return;}if(token!==generation.current)return;reservation.current=null;
          resultBlob.current=new Blob([data.wav], {type:'audio/wav'});
          const url = URL.createObjectURL(resultBlob.current);
          if(fileRef.current)await writeDraft('changer',{file:fileRef.current,original,target,output:resultBlob.current,seconds:data.seconds,resultOriginal:Number(original),resultTarget:Number(target)}).catch(()=>setStorageNote('Could not save this result for recovery. Keep this page open.'));
          if(token!==generation.current){URL.revokeObjectURL(url);return;}
          urls.current.result = url;
          setResult({ url, seconds: data.seconds, original: Number(original), target: Number(target), peaks: data.peaks });
          cancel();
        }
      };
      const channels = Array.from({ length: source.buffer.numberOfChannels }, (_, index) => source.buffer.getChannelData(index).slice());
      engine.postMessage({ channels, sampleRate: source.buffer.sampleRate, ratio }, channels.map(channel => channel.buffer));
    } catch(cause) { if(token!==generation.current)return;cancel();setLimited(cause instanceof FreeLimitError);setError(cause instanceof Error?cause.message:t.toolRenderError); }
  }

  function togglePlayback() {
    const audio = media.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setError(t.toolPlaybackError));
    else audio.pause();
  }
  const phase = stage ? 'working' : result ? 'success' : error ? 'error' : 'idle';
  const stageLabel = stage === 'sample' ? t.toolExampleLoading : stage === 'read' ? t.toolRead : stage === 'analyze' ? t.toolAnalyze : stage === 'write' ? t.toolWrite : t.toolStretch;
  const pickerLabel = source ? t.toolChange : t.toolChoose;
  return <div data-capability="tempo-change" data-operation="tool-spec" data-state={phase}>
    <ToolFrame id="tool" label={t.toolTitle} className="tempo-frame" input={<div className="tempo-input">
      <input ref={picker} id="audio" data-tool-input="audio" aria-label={t.toolChoose} type="file" accept=".mp3,.wav,audio/mpeg,audio/wav" className="tempo-file-input" onChange={e => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (file) void load(file); }} />
      <div className={`tempo-drop${drag ? ' is-dragover' : ''}${source&&!limited ? ' has-file' : ''}`} onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); const file = e.dataTransfer.files[0]; if (file) void load(file); }}>
        {limited?<UpgradeNotice/>:<>        {source ? <div className="tempo-file"><strong>{source.name}</strong><span>{duration(source.buffer.duration)}</span></div> : <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 22V5m-7 7 7-7 7 7M5 21v6h22v-6"/></svg>}
        <button type="button" className={source ? 'tempo-link' : 'tempo-secondary'} onClick={() => picker.current?.click()}>{pickerLabel}</button>
        {!source && <p>{t.toolHint}</p>}<p>{displayedLimits?`Up to ${displayedLimits.maxBytes/1048576} MB · Up to ${displayedLimits.maxSeconds/60} minutes · Mono or stereo`:'Checking file limits…'}</p></>}
      </div>
      <div className="ss-fields tempo-fields">
        <label className="ss-field" htmlFor="original-bpm"><span className="ss-field-label">{t.toolOriginal}</span><input className="ss-field-control" ref={originalInput} id="original-bpm" data-tool-input="original-bpm" type="number" min="1" max="999" step="any" value={original} disabled={stage === 'stretch' || stage === 'write'} onChange={e => { bpmEdited.current.original = true; invalidate(); setEstimated(false); setOriginal(e.target.value); }} /></label>
        <label className="ss-field" htmlFor="target-bpm"><span className="ss-field-label">{t.toolTarget}</span><input className="ss-field-control" ref={targetInput} id="target-bpm" data-tool-input="target-bpm" type="number" min="1" max="999" step="any" value={target} disabled={stage === 'stretch' || stage === 'write'} onChange={e => { bpmEdited.current.target = true; invalidate(); setTarget(e.target.value); }} /></label>
      </div>
      {source && !stage && ready && (ratio < .75 || ratio > 1.5) ? <p className="tempo-note">{t.toolRange}</p> : source && !stage && estimated ? <p className="tempo-note">{t.toolEstimate}</p> : null}
      <PrimaryAction data-tool-primary aria-disabled={!ready || Boolean(stage)} aria-busy={Boolean(stage)} onClick={renderTempo}>{stage ? stageLabel : !source ? t.toolNeedFile : !ready ? t.toolNeedBpm : t.toolPreview}</PrimaryAction>
      {stage && <div className="tempo-work"><div role="status">{stageLabel}</div><progress max={100} value={progress} aria-label={t.toolProgress} /><span>{progress}%</span><button type="button" className="tempo-link" onClick={cancel}>{t.toolCancel}</button></div>}
      {error && !result && <p role="alert" className="tempo-error">{error}</p>}
    </div>} result={result && source ? <div ref={output} data-tool-output data-state="success" className="tempo-result">
      <div className="ss-repel"><h2>{formatMessage(t.toolBpm, { bpm: result.target })}</h2><span>{duration(result.seconds)}</span></div>
      <figure className="tempo-ruler">
        <figcaption>{formatMessage(t.toolSpacing, { original: result.original, target: result.target })}</figcaption>
        <svg viewBox="0 0 600 36" aria-hidden="true" preserveAspectRatio="none">
          {[result.original, result.target].map((bpm, row) => { const step = 100 * Math.min(result.original, result.target) / bpm; const count = Math.min(120, Math.floor(592 / step) + 1); return <path key={row} d={Array.from({length: count}, (_, i) => `M${4 + i * step} ${row * 18 + 2}v12`).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" />; })}
        </svg>
      </figure>
      <div className="tempo-player">
        <div role="group" aria-label={t.toolCompare} className="tempo-compare">
          {[false, true].map(before => <button type="button" className="tempo-link" key={String(before)} aria-pressed={compare === before} onClick={() => { if (compare === before) return; media.current?.pause(); setPlaying(false); setPosition(0); setCompare(before); }}>{before ? t.toolBefore : t.toolAfter}</button>)}
        </div>
        <audio key={compare ? 'original' : 'adjusted'} ref={media} src={compare ? source.url : result.url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={e => setPosition(e.currentTarget.currentTime)} />
        <button type="button" className="tempo-secondary" aria-pressed={playing} onClick={togglePlayback}>{playing ? t.toolPause : t.toolPlay}</button>
        <input className="tempo-seek" type="range" aria-label={t.toolSeek} min="0" max={compare ? source.buffer.duration : result.seconds} step="0.01" value={position} onChange={e => { if (media.current) media.current.currentTime = Number(e.target.value); setPosition(Number(e.target.value)); }} />
        <output>{duration(position)}</output>
        <a className="tempo-secondary" href={result.url} download={`${source.name.replace(/\.[^.]+$/, '')}-${result.target}bpm.wav`}>{t.toolDownload}</a>
      </div>
      {error && <p role="alert" className="tempo-error">{error}</p>}
    </div> : undefined} />
    {storageNote&&<p role="status">{storageNote}</p>}
    {source&&<p className="tool-draft-note">Local file, settings and result recovery lasts up to 30 minutes when browser storage is available.<button className="tempo-link" onClick={()=>{cancel();invalidate();fileRef.current=null;setSource(undefined);setOriginal('');setTarget('');URL.revokeObjectURL(urls.current.source);urls.current.source='';void writeDraft('changer',null).catch(()=>{});}}>Clear file</button></p>}
    <div className="tempo-example">
      <button className="tempo-link" type="button" data-shipsite-example aria-controls="tool" aria-disabled={Boolean(stage)} onClick={() => { if (!stage) void loadExample(); }}>{t.toolExample}</button>
      <p data-shipsite-example-credit><a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037">{t.toolExampleTrack}</a>{t.toolExampleAttribution}<a href="https://creativecommons.org/licenses/by/3.0/">{t.toolExampleLicense}</a>{t.toolExampleEdit}</p>
    </div>
  </div>;
}
