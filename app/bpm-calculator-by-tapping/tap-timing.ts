import { beatsPerMinute } from "@/lib/tempo-math";

// Intermediate intervals telescope: their sum is lastMs minus firstMs.
export type TapTiming = { firstMs: number; lastMs: number; intervals: number };

export function recordTap(previous: TapTiming | null, timestampMs: number): TapTiming | null {
  if (!Number.isFinite(timestampMs)) return previous;
  if (previous === null) return { firstMs: timestampMs, lastMs: timestampMs, intervals: 0 };
  if (timestampMs <= previous.lastMs) return previous;
  return { firstMs: previous.firstMs, lastMs: timestampMs, intervals: previous.intervals + 1 };
}

export function bpmFromIntervals(intervals: number, seconds: number): number | null {
  if (!Number.isSafeInteger(intervals) || intervals < 1 || !Number.isFinite(seconds) || seconds <= 0) return null;
  const bpm = beatsPerMinute(intervals, seconds);
  return Number.isFinite(bpm) && bpm > 0 ? bpm : null;
}
