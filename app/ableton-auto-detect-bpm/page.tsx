import type { Metadata } from "next";
import { Section } from "@/components/Layout";
import { recipeStyles } from "@/components/native/recipe-styles";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { shareCard } from "@/lib/share-card";
import { absoluteSiteUrl, isPreviewDeployment, ogLocaleFor, siteConfig } from "@/lib/site-config";
import { staticAssetHref } from "@/lib/static-assets";
import TempoExample from "./TempoExample";
import styles from "./guide.module.css";

export const dynamic = "force-static";

const title = "How to Auto-Detect BPM in Ableton Live";
const description = "New recording not auto-detecting BPM in Ableton Live 12? Check import Warp settings, retest with a fresh file, and check the estimate against counted beats.";
const warpManual = "https://www.ableton.com/en/live-manual/12/audio-clips-tempo-and-warping/";
const filesManual = "https://www.ableton.com/en/live-manual/12/managing-files-and-sets/";

export function generateMetadata(): Metadata {
  const canonical = absoluteSiteUrl("/ableton-auto-detect-bpm");
  const card = shareCard(siteConfig.ogImage) ?? shareCard(siteConfig.brandLogo);
  const image = card?.src ?? siteConfig.brandLogo;
  const images = image ? [absoluteSiteUrl(image)] : undefined;
  const preview = isPreviewDeployment();

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: !preview, follow: !preview },
    icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
    manifest: "/site.webmanifest",
    openGraph: {
      type: "website",
      url: canonical,
      siteName: siteConfig.brandName,
      locale: ogLocaleFor("en"),
      title,
      description,
      images,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images },
  };
}

export default function AbletonAutoDetectBpmGuide() {
  const recipeStylesHref = staticAssetHref(recipeStyles);

  return (
    <html lang="en">
      <head>
        <meta name="shipsite-version" content={process.env.NEXT_PUBLIC_SHIPSITE_VERSION_ID ?? "unversioned"} />
        {siteConfig.fontLinks?.map((href) => <link key={href} rel="stylesheet" href={href} />)}
        {recipeStylesHref ? (
          <link rel="stylesheet" href={recipeStylesHref} />
        ) : recipeStyles ? (
          <style data-shipsite-sheet="recipe" dangerouslySetInnerHTML={{ __html: recipeStyles }} />
        ) : null}
      </head>
      <body data-composition="native-authored" className={styles.guide}>
        <SiteHeader config={siteConfig} />
        <main id="main-content" tabIndex={-1} className="inner-page">
          <section className={`ss-lines inner-title ${styles.hero}`} aria-labelledby="ableton-auto-bpm-title">
            <div className="ss-container">
              <h1 id="ableton-auto-bpm-title">{title}</h1>
              <p className={styles.hint}>Enter your beat count and timing to check the original tempo.</p>
              <TempoExample />
            </div>
          </section>
          <Section id="import-settings" title="1. Check the import setting for your recording">
            <p>For a long recording, open Live 12’s <strong>Settings → Record/Warp/Launch</strong> and turn on <strong>Auto-Warp Long Samples</strong>. This tells Live to try to warp newly imported long audio to the Set tempo. If you’re dragging in a short loop or a one-shot, check <strong>Loop/Warp Short Samples</strong> instead. Use a longer recording for the test below so you’re testing the long-sample setting.</p>
            <p>Audio analysis collects information about a file. Auto-Warp uses timing information to try to sync the clip to the Set. An unwarped clip or an unchanged tempo in the top bar doesn’t mean Live skipped file analysis. The clip’s source tempo estimate is Live’s interpretation of the original timing; the tempo in the top bar is the Set tempo, not a detector readout.</p>
            <p>These setting names are for Live 12. See Ableton’s <a href={warpManual}>Live 12 manual: Audio Clips, Tempo, and Warping</a> for short-sample import behavior and auto-warping long samples.</p>
          </Section>
          <Section id="fresh-file-test" title="2. Retest with a file Live hasn’t seen before">
            <ol className={styles.steps}>
              <li>Record about a minute of a steady, clearly accented pulse, such as claps against a known metronome tempo. Save it as a new WAV that you haven’t opened in Live. Don’t reuse an existing clip, copy an accompanying <code>.asd</code> file, or export a version that’s already been warped.</li>
              <li>In a scratch Set with <strong>Auto-Warp Long Samples</strong> on, drag that WAV from Finder or Explorer onto an audio track in Arrangement View. Set a different Set tempo from the test pulse so you can tell the two apart.</li>
              <li>Open the new clip and check <strong>Warp</strong> before changing anything. Note whether it’s on and whether the waveform’s downbeats line up with the clip grid. Then repeat with a fresh file of the problem recording so you can compare it with the steady test.</li>
            </ol>
            <p>A saved analysis file can contain sample settings that Live reuses. For the distinction between a fresh import and stored sample settings, see <a href={filesManual}>Managing Files and Sets</a> in the Live 12 manual, under “Analysis Files (.asd).”</p>
          </Section>
          <Section id="interpret-import" title="3. Tell a missed Auto-Warp from a bad tempo estimate">
            <h3>Warp is off after import</h3>
            <p>Automatic warping wasn’t applied to this import. That’s not proof that no analysis ran. If even the steady test file comes in unwarped, recheck the long-sample setting and the file you actually dragged in. Retest with a different unused long WAV after changing the setting. If only the problem recording comes in unwarped, check whether it’s a short sample and review the short-sample setting. You can turn Warp on manually if you need sync, but that won’t tell you what happened automatically on import.</p>
            <h3>Warp is on, but the grid doesn’t match</h3>
            <p>On the fresh import, automatic warping was applied, but its timing can still be wrong. Check several downbeats: a steady offset can mean the grid started on the wrong beat, while a mismatch that grows suggests the tempo or beat count is wrong. Half- and double-time can both sound plausible. Weak attacks or a changing tempo can also make a single BPM unreliable. Time a steady passage at the original speed before changing the Set tempo. If the pace varies, check separate passages instead of forcing one BPM onto the whole file.</p>
          </Section>
          <Section id="count-the-beats" title="4. Check the estimate against the original recording" band>
            <p>For a timing example, count 12 complete bars in 4/4 from the first downbeat at 0:02 to the downbeat that starts bar 13 at 0:32. That’s 48 beat intervals in 30 seconds. <strong>BPM = beat intervals × 60 ÷ elapsed seconds</strong>, so 48 × 60 ÷ 30 = <strong>96 BPM</strong>. Don’t include the pickup or stop on the last beat of bar 12.</p>
            <p>A half-time guess of 48 BPM would put the end of those 12 bars at 1:02, not 0:32. To try a double-time guess, change the candidate to 192 BPM in the calculator: the same 48 intervals would take 15 seconds, not 30. These are timing calculations, not readings from Live. Follow the accents and bar lines to decide which pulse matches your recording.</p>
            <p><a href="/bpm-finder">Check the original file with BPM Finder</a> and compare its estimate with your count. Use the unwarped recording, not a synced export. Already working with a clip in a Set? Go straight to <a href="/ableton-find-bpm-of-clip">How to Find the Original BPM of a Clip in Ableton Live</a>.</p>
            <p>After checking the original tempo, if you want to save a separate practice copy at a different speed, you can <a href="/">set a practice tempo for the original recording</a>. Select the original audio file again on the homepage.</p>
          </Section>
        </main>
        <SiteFooter config={siteConfig} />
      </body>
    </html>
  );
}
