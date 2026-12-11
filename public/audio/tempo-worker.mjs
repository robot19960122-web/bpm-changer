import { estimateTempo } from './analyze-tempo.mjs';

const corePath = new URL('./stretch-core.mjs', import.meta.url).href;

const block = 4096;
const heapOf = (module) => new Float32Array(module.exports?.memory.buffer ?? module.HEAP8.buffer);
self.onmessage = async ({ data: { channels, sampleRate, ratio, analyze } }) => {
  try {
    if (analyze) {
      self.postMessage(estimateTempo([analyze], sampleRate));
      return;
    }
    const stretch = ratio === 1 ? null : await (await import(corePath)).default();
    const frames = Math.max(1, Math.round(channels[0].length / ratio));
    const wav = new ArrayBuffer(44 + frames * channels.length * 2);
    const header = new DataView(wav);
    const tag = (at, s) => [...s].forEach((c, i) => header.setUint8(at + i, c.charCodeAt(0)));
    tag(0, 'RIFF'); header.setUint32(4, wav.byteLength - 8, true);
    tag(8, 'WAVE'); tag(12, 'fmt '); header.setUint32(16, 16, true);
    header.setUint16(20, 1, true); header.setUint16(22, channels.length, true);
    header.setUint32(24, sampleRate, true); header.setUint32(28, sampleRate * channels.length * 2, true);
    header.setUint16(32, channels.length * 2, true); header.setUint16(34, 16, true);
    tag(36, 'data'); header.setUint32(40, wav.byteLength - 44, true);
    const pcm = new Int16Array(wav, 44);
    const peaks = new Float32Array(160);
    let source = 0, written = 0, cursor = 0, skip = 0, base = 0;
    if (stretch) {
      stretch._presetDefault(channels.length, sampleRate);
      skip = stretch._outputLatency();
      const lookahead = stretch._inputLatency();
      base = stretch._setBuffers(channels.length, Math.max(Math.ceil(block * ratio), block, lookahead)) / 4;
      const stride = Math.max(Math.ceil(block * ratio), block, lookahead);
      for (let c = 0; c < channels.length; c++) {
        const heap = heapOf(stretch);
        heap.fill(0, base + c * stride, base + c * stride + lookahead);
        heap.set(channels[c].subarray(0, lookahead), base + c * stride);
      }
      stretch._seek(lookahead, ratio);
      source = lookahead;
    }
    const stride = stretch ? Math.max(Math.ceil(block * ratio), block, stretch._inputLatency()) : block;
    let report = 0;
    while (written < frames) {
      const count = Math.min(block, frames - written + skip);
      if (stretch) {
        const next = Math.round((cursor + count) * ratio);
        const incoming = next - Math.round(cursor * ratio);
        // Limit both the input and output sides to the allocated channel stride.
        if (incoming > stride) throw new Error('Block too large');
        for (let c = 0; c < channels.length; c++) {
          const at = base + c * stride;
          heapOf(stretch).fill(0, at, at + incoming);
          heapOf(stretch).set(channels[c].subarray(source, source + incoming), at);
        }
        stretch._process(incoming, count);
        source += incoming;
      }
      const drop = Math.min(count, skip);
      skip -= drop;
      for (let i = drop; i < count; i++, written++) {
        const bin = Math.floor(written * peaks.length / frames);
        for (let c = 0; c < channels.length; c++) {
          const sample = stretch ? heapOf(stretch)[base + (channels.length + c) * stride + i] : channels[c][written];
          const value = Math.max(-1, Math.min(1, sample));
          pcm[written * channels.length + c] = Math.round(value * (value < 0 ? 32768 : 32767));
          peaks[bin] = Math.max(peaks[bin], Math.abs(value));
        }
      }
      cursor += count;
      const percent = Math.floor(100 * written / frames);
      if (percent >= report) {
        self.postMessage({ progress: percent });
        report = percent + 1;
      }
    }
    self.postMessage({ wav, peaks, seconds: frames / sampleRate }, [wav, peaks.buffer]);
  } catch (error) {

    self.postMessage({ error: true });
  }
};
