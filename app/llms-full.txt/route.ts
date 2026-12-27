import { absoluteSiteUrl, normalizeRoutePath, siteConfig } from "../../lib/site-config";
import { loadPageContent } from "../../lib/content-loader";

export const dynamic = "force-static";

// llms-full.txt (llmstxt.org): every indexable page's own words as markdown,
// so an answer engine can quote the site without rendering it. Same routes
// and the same frozen copy as llms.txt and the sitemap; nothing is written
// here that the page does not already say.
function inline(text: string | undefined | null): string {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

export async function GET(): Promise<Response> {
  const routes = siteConfig.routes.filter((route) => route.index !== false);
  const pages = await Promise.all(routes.map(async (route) => {
    const content = await loadPageContent(route.contentKey, route);
    const lines: string[] = [`# ${inline(content.h1 || content.title || route.title)}`, "", `Source: ${absoluteSiteUrl(route.path)}`, ""];
    if (inline(content.heroText)) lines.push(inline(content.heroText), "");
    for (const section of content.sections ?? []) {
      if (inline(section.title)) lines.push(`## ${inline(section.title)}`, "");
      if (inline(section.body)) lines.push(inline(section.body), "");
      for (const item of section.items ?? []) lines.push(`- ${inline(item.title)}${inline(item.body) ? `: ${inline(item.body)}` : ""}`);
      for (const step of section.steps ?? []) lines.push(`- ${inline(step.title)}${inline(step.body) ? `: ${inline(step.body)}` : ""}`);
      if ((section.items ?? []).length || (section.steps ?? []).length) lines.push("");
    }
    if ((content.faq ?? []).length) {
      lines.push(siteConfig.language?.toLowerCase().startsWith("zh") ? "## 常见问题" : "## FAQ", "");
      for (const entry of content.faq ?? []) lines.push(`### ${inline(entry.question)}`, "", inline(entry.answer), "");
    }
    return lines.join("\n");
  }));
  // Mirror the article text of the standalone English guide, which has no frozen content entry.
  const guidePath = "/ableton-auto-detect-bpm";
  if (!routes.some((route) => normalizeRoutePath(route.path) === guidePath)) {
    pages.push([
      "# How to Auto-Detect BPM in Ableton Live",
      "",
      `Source: ${absoluteSiteUrl(guidePath)}`,
      "",
      "Check what Live 12 does when you drag in a new recording.",
      "",
      "## 1. Check the import setting for your recording",
      "",
      "For a long recording, open Live 12’s **Settings → Record/Warp/Launch** and turn on **Auto-Warp Long Samples**. This tells Live to try to warp newly imported long audio to the Set tempo. If you’re dragging in a short loop or a one-shot, check **Loop/Warp Short Samples** instead. Use a longer recording for the test below so you’re testing the long-sample setting.",
      "",
      "Audio analysis collects information about a file. Auto-Warp uses timing information to try to sync the clip to the Set. An unwarped clip or an unchanged tempo in the top bar doesn’t mean Live skipped file analysis. The clip’s source tempo estimate is Live’s interpretation of the original timing; the tempo in the top bar is the Set tempo, not a detector readout.",
      "",
      "These setting names are for Live 12. See Ableton’s [Live 12 manual: Audio Clips, Tempo, and Warping](https://www.ableton.com/en/live-manual/12/audio-clips-tempo-and-warping/) for short-sample import behavior and auto-warping long samples.",
      "",
      "## 2. Retest with a file Live hasn’t seen before",
      "",
      "1. Record about a minute of a steady, clearly accented pulse, such as claps against a known metronome tempo. Save it as a new WAV that you haven’t opened in Live. Don’t reuse an existing clip, copy an accompanying `.asd` file, or export a version that’s already been warped.",
      "2. In a scratch Set with **Auto-Warp Long Samples** on, drag that WAV from Finder or Explorer onto an audio track in Arrangement View. Set a different Set tempo from the test pulse so you can tell the two apart.",
      "3. Open the new clip and check **Warp** before changing anything. Note whether it’s on and whether the waveform’s downbeats line up with the clip grid. Then repeat with a fresh file of the problem recording so you can compare it with the steady test.",
      "",
      "A saved analysis file can contain sample settings that Live reuses. For the distinction between a fresh import and stored sample settings, see [Managing Files and Sets](https://www.ableton.com/en/live-manual/12/managing-files-and-sets/) in the Live 12 manual, under “Analysis Files (.asd).”",
      "",
      "## 3. Tell a missed Auto-Warp from a bad tempo estimate",
      "",
      "### Warp is off after import",
      "",
      "Automatic warping wasn’t applied to this import. That’s not proof that no analysis ran. If even the steady test file comes in unwarped, recheck the long-sample setting and the file you actually dragged in. Retest with a different unused long WAV after changing the setting. If only the problem recording comes in unwarped, check whether it’s a short sample and review the short-sample setting. You can turn Warp on manually if you need sync, but that won’t tell you what happened automatically on import.",
      "",
      "### Warp is on, but the grid doesn’t match",
      "",
      "On the fresh import, automatic warping was applied, but its timing can still be wrong. Check several downbeats: a steady offset can mean the grid started on the wrong beat, while a mismatch that grows suggests the tempo or beat count is wrong. Half- and double-time can both sound plausible. Weak attacks or a changing tempo can also make a single BPM unreliable. Time a steady passage at the original speed before changing the Set tempo. If the pace varies, check separate passages instead of forcing one BPM onto the whole file.",
      "",
      "## 4. Check the estimate against the original recording",
      "",
      "For a timing example, count 12 complete bars in 4/4 from the first downbeat at 0:02 to the downbeat that starts bar 13 at 0:32. That’s 48 beat intervals in 30 seconds. **BPM = beat intervals × 60 ÷ elapsed seconds**, so 48 × 60 ÷ 30 = **96 BPM**. Don’t include the pickup or stop on the last beat of bar 12.",
      "",
      "A half-time guess of 48 BPM would put the end of those 12 bars at 1:02, not 0:32. To try a double-time guess, change the candidate to 192 BPM in the calculator: the same 48 intervals would take 15 seconds, not 30. These are timing calculations, not readings from Live. Follow the accents and bar lines to decide which pulse matches your recording.",
      "",
      `[Check the original file with BPM Finder](${absoluteSiteUrl("/bpm-finder")}) and compare its estimate with your count. Use the unwarped recording, not a synced export. Already working with a clip in a Set? Go straight to [How to Find the Original BPM of a Clip in Ableton Live](${absoluteSiteUrl("/ableton-find-bpm-of-clip")}).`,
      "",
    ].join("\n"));
  }
  const body = [`# ${inline(siteConfig.brandName)}`, "", `> ${inline(siteConfig.description)}`, "", ...pages].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
