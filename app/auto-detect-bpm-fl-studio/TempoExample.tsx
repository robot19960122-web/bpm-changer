"use client";

import { useState } from "react";
import { beatsPerMinute } from "@/lib/tempo-math";
import styles from "./guide.module.css";

const fields = [
  { key: "bars", label: "Consecutive bars", step: "1" },
  { key: "beatsPerBar", label: "Beats per bar", step: "1" },
  { key: "seconds", label: "Elapsed seconds", step: "any" },
  { key: "candidate", label: "Candidate BPM", step: "any" },
] as const;

type Field = (typeof fields)[number];

function validInput(field: Field, value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && (field.step !== "1" || Number.isSafeInteger(number));
}

const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });

function format(value: number) {
  const magnitude = Math.abs(value);
  return magnitude !== 0 && (magnitude < 0.001 || magnitude >= 1e9)
    ? value.toExponential(2)
    : decimal.format(value);
}

export default function TempoExample() {
  const [values, setValues] = useState({ bars: "8", beatsPerBar: "4", seconds: "16", candidate: "120" });
  const valid = fields.every((field) => validInput(field, values[field.key]));
  const beats = Number(values.bars) * Number(values.beatsPerBar);
  const elapsed = Number(values.seconds);
  const candidate = Number(values.candidate);
  const half = candidate / 2;
  const measured = beatsPerMinute(beats, elapsed);
  const originalDuration = (beats * 60) / candidate;
  const halfDuration = (beats * 60) / half;
  const originalDifference = elapsed - originalDuration;
  const halfDifference = elapsed - halfDuration;
  const usable = valid && Number.isSafeInteger(beats)
    && [half, measured, originalDuration, halfDuration].every((value) => Number.isFinite(value) && value > 0)
    && [originalDifference, halfDifference].every(Number.isFinite);

  return (
    <div className={styles.example}>
      <fieldset className={`ss-tool ${styles.inputs}`}>
        <legend className={styles.legend}>Bar timing calculator</legend>
        <div className={styles.fields}>
          {fields.map((field) => (
            <label key={field.key} className={styles.field}>
              <span>{field.label}</span>
              <input
                type="number"
                inputMode={field.step === "1" ? "numeric" : "decimal"}
                min={field.step === "1" ? "1" : "0"}
                step={field.step}
                value={values[field.key]}
                aria-invalid={validInput(field, values[field.key]) ? undefined : true}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setValues((previous) => ({ ...previous, [field.key]: value }));
                }}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.result} role="status" aria-atomic="true" aria-label="Bar timing results">
        {usable ? (
          <>
            <p><strong>Measured tempo: {format(measured)} BPM</strong> ({format(beats)} beats × 60 ÷ {format(elapsed)} s)</p>
            <ul>
              <li><strong>Original candidate ({format(candidate)} BPM):</strong> {format(originalDuration)} s expected · {originalDifference > 0 ? "+" : ""}{format(originalDifference)} s difference</li>
              <li><strong>Half-speed candidate ({format(half)} BPM):</strong> {format(halfDuration)} s expected · {halfDifference > 0 ? "+" : ""}{format(halfDifference)} s difference</li>
            </ul>
          </>
        ) : (
          <p>{valid ? "These values are too large or too small to calculate reliably." : "Enter positive whole numbers for bars and beats per bar, and positive numbers for elapsed seconds and candidate BPM."}</p>
        )}
      </div>
      <div className={styles.notes}>
        <p>Expected time is beats × 60 ÷ candidate BPM. The difference is elapsed time minus expected time: negative means the last downbeat arrived early, positive means it arrived late, assuming the bar count and starting downbeat are right.</p>
        <p><strong>Try a variation:</strong> Keep 8 bars, 4 beats per bar, and a candidate of 120 BPM, but enter 32 seconds. The measured tempo becomes 60 BPM. The 120 BPM grid would end those eight bars 16 seconds early. Verify that you actually hear eight bars, not sixteen, before choosing 60. For a quick comparison, <a href="/bpm-calculator-by-tapping">tap along to check the bpm</a>.</p>
        <p><a href="/bpm-finder">Estimate BPM from your original file with BPM Finder</a>, then compare that estimate with what you count.</p>
      </div>
    </div>
  );
}
