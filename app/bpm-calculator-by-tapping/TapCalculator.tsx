"use client";

import { useState } from "react";
import { bpmFromIntervals, recordTap, type TapTiming } from "./tap-timing";
import styles from "./tapping.module.css";

const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat("en-US");

function formatBpm(bpm: number) {
  return bpm < 0.01 || bpm >= 1e9 ? bpm.toExponential(2) : decimal.format(bpm);
}

function isTapKey(key: string) {
  return key === " " || key === "Enter";
}

export function TapCalculator() {
  const [timing, setTiming] = useState<TapTiming | null>(null);
  const intervals = timing?.intervals ?? 0;
  const taps = timing === null ? 0 : intervals + 1;
  const bpm = timing === null ? null : bpmFromIntervals(intervals, (timing.lastMs - timing.firstMs) / 1000);

  function tap() {
    const now = performance.now();
    setTiming((previous) => recordTap(previous, now));
  }

  return (
    <div className={`ss-tool ${styles.calculator}`}>
      <button
        type="button"
        className={`ss-primary ${styles.tap}`}
        aria-describedby="tap-keys"
        onClick={tap}
        onKeyDown={(event) => {
          if (!isTapKey(event.key) || event.nativeEvent.isComposing) return;
          // Count the press, not the browser's generated button click.
          event.preventDefault();
          if (!event.repeat) tap();
        }}
        onKeyUp={(event) => {
          if (isTapKey(event.key) && !event.nativeEvent.isComposing) event.preventDefault();
        }}
      >
        Tap the beat
      </button>
      <p id="tap-keys" className={styles.keys}>With the tap button focused, press Space or Enter.</p>
      <div className={styles.reading} role="status" aria-atomic="true">
        <p className={styles.bpm}>{bpm === null ? "— BPM" : `${formatBpm(bpm)} BPM`}</p>
        <p>{whole.format(taps)} {taps === 1 ? "tap" : "taps"} · {whole.format(intervals)} {intervals === 1 ? "interval" : "intervals"}</p>
        {bpm === null && <p>Tap at least twice to see your tempo.</p>}
      </div>
      <button type="button" className={`ss-secondary ${styles.reset}`} onClick={() => setTiming(null)}>Reset</button>
    </div>
  );
}

export function TapExample() {
  const [tapCount, setTapCount] = useState("5");
  const [elapsed, setElapsed] = useState("2");
  const count = Number(tapCount);
  const seconds = Number(elapsed);
  const countValid = Number.isSafeInteger(count) && count >= 2;
  const secondsValid = Number.isFinite(seconds) && seconds > 0;
  const intervals = count - 1;
  const bpm = countValid && secondsValid ? bpmFromIntervals(intervals, seconds) : null;

  return (
    <fieldset className={`ss-tool ${styles.example}`}>
      <legend>Worked example</legend>
      <div className={styles.fields}>
        <label>
          Number of taps
          <input type="number" inputMode="numeric" min="2" step="1" value={tapCount}
            aria-invalid={!countValid || undefined} onChange={(event) => setTapCount(event.currentTarget.value)} />
        </label>
        <label>
          Seconds from first to last tap
          <input type="number" inputMode="decimal" min="0" step="any" value={elapsed}
            aria-invalid={!secondsValid || undefined} onChange={(event) => setElapsed(event.currentTarget.value)} />
        </label>
      </div>
      <p className={styles.exampleResult} role="status" aria-atomic="true">
        {bpm !== null ? (
          <>{whole.format(intervals)} {intervals === 1 ? "interval" : "intervals"} × 60 ÷ {String(seconds)} s = <strong>{formatBpm(bpm)} BPM</strong></>
        ) : countValid && secondsValid ? (
          "This duration is too short to calculate a finite BPM. Try a longer duration."
        ) : (
          "Enter a whole number of at least 2 taps and a duration greater than 0 seconds."
        )}
      </p>
    </fieldset>
  );
}
