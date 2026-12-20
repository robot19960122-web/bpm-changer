// Downsample into an onset envelope, then compare repetitions of its attacks.
// The estimate is always editable: a recording can have several plausible pulses.
export function estimateTempo(channels, sampleRate) {
  const hop = Math.round(sampleRate / 100);
  const length = Math.min(channels[0].length, sampleRate * 90);
  const size = Math.floor(length / hop);
  const onset = new Float32Array(size);
  const bass = new Float32Array(channels.length);
  const previous = new Float32Array(2);
  const cutoff = 1 - Math.exp(-2 * Math.PI * 180 * 4 / sampleRate);
  for (let n = 0; n < size; n++) {
    let low = 0, high = 0;
    for (let c = 0; c < channels.length; c++) {
      const x = channels[c];
      for (let i = n * hop; i < (n + 1) * hop; i += 4) {
        bass[c] += cutoff * (x[i] - bass[c]);
        low += bass[c] ** 2;
        high += (x[i] - bass[c]) ** 2;
      }
    }
    const a = Math.log1p(20 * Math.sqrt(low / hop));
    const b = Math.log1p(20 * Math.sqrt(high / hop));
    onset[n] = n ? Math.max(0, a - previous[0]) + .65 * Math.max(0, b - previous[1]) : 0;
    previous[0] = a;
    previous[1] = b;
  }
  const hz = sampleRate / hop;
  const scores = new Float32Array(2 + Math.ceil(hz * 60 / 55));
  for (let lag = 1; lag < scores.length; lag++) {
    let dot = 0, a = 0, b = 0;
    for (let i = lag; i < size; i++) {
      dot += onset[i] * onset[i - lag];
      a += onset[i] ** 2;
      b += onset[i - lag] ** 2;
    }
    scores[lag] = a && b ? dot / Math.sqrt(a * b) : 0;
  }
  let best = 0, strength = 0;
  for (let lag = Math.ceil(hz * 60 / 200); lag < scores.length - 1; lag++) {
    const bpm = hz * 60 / lag;
    const score = scores[lag] * (bpm >= 75 && bpm <= 170 ? 1 : .86);
    if (score > strength) { strength = score; best = lag; }
  }
  if (!best || size < hz * 2.5 || strength < .12) return { bpm: 120, uncertain: true };
  const a = scores[best - 1], b = scores[best], c = scores[best + 1];
  const d = a - 2 * b + c;
  const offset = d ? Math.max(-.5, Math.min(.5, (a - c) / (2 * d))) : 0;
  return { bpm: Math.round(hz * 60 / (best + offset)), uncertain: strength < .29 };
}
