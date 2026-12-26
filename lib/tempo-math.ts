/** Convert beat intervals measured over elapsed seconds to beats per minute. */
export function beatsPerMinute(beatIntervals: number, elapsedSeconds: number): number {
  return (beatIntervals * 60) / elapsedSeconds;
}
