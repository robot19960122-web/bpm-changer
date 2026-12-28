"use client";

import { useState } from "react";
import { beatsPerMinute } from "@/lib/tempo-math";
import styles from "./guide.module.css";

const fields = [
  { key: "intervals", label: "Beat intervals", whole: true },
  { key: "seconds", label: "Elapsed seconds", whole: false },
  { key: "candidate", label: "Candidate BPM", whole: false },
] as const;

function validInput(value: string, whole: boolean) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && (!whole || Number.isSafeInteger(number));
}

const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });

function format(value: number) {
  return value < 0.001 || value >= 1e9 ? value.toExponential(3) : decimal.format(value);
}

export default function TempoExample() {
  const [values, setValues] = useState({ intervals: "48", seconds: "30", candidate: "48" });
  const valid = fields.every(({ key, whole }) => validInput(values[key], whole));
  const intervals = Number(values.intervals);
  const seconds = Number(values.seconds);
  const candidate = Number(values.candidate);
  const bpm = beatsPerMinute(intervals, seconds);
  const expectedSeconds = (intervals * 60) / candidate;
  const usable = valid && [bpm, expectedSeconds].every((value) => Number.isFinite(value) && value > 0);

  return (
    <div className={styles.example}>
      <fieldset className={`ss-tool ${styles.inputs}`}>
        <legend className={styles.legend}>Beat timing calculator</legend>
        <div className={styles.fields}>
          {fields.map(({ key, label, whole }) => (
            <label key={key} className={styles.field}>
              <span>{label}</span>
              <input
                type="number"
                inputMode={whole ? "numeric" : "decimal"}
                min={whole ? "1" : "0"}
                step={whole ? "1" : "any"}
                value={values[key]}
                aria-invalid={validInput(values[key], whole) ? undefined : true}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setValues((previous) => ({ ...previous, [key]: value }));
                }}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.result} role="status" aria-atomic="true" aria-label="Beat timing results">
        {usable ? (
          <>
            <p><strong>Calculated tempo: {format(bpm)} BPM</strong> ({format(intervals)} × 60 ÷ {format(seconds)} s)</p>
            <p>At {format(candidate)} BPM, those intervals would take {format(expectedSeconds)} s. Your elapsed time: {format(seconds)} s.</p>
          </>
        ) : (
          <p>{valid ? "These values are too large or too small to calculate reliably." : "Enter a positive whole number of beat intervals and positive numbers for elapsed seconds and candidate BPM."}</p>
        )}
      </div>
      <p className={styles.hint}>This calculates BPM from your timing, not from an Ableton Live readout. <a href="#count-the-beats">See where to start and stop counting.</a></p>
      <p>If you don’t have timing data, you can <a href="/bpm-calculator-by-tapping">tap along to check the original bpm</a>.</p>
    </div>
  );
}
