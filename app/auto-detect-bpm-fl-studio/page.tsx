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

const title = "How to Auto-Detect BPM in FL Studio";
const description = "Detect an Audio Clip’s tempo in FL Studio, choose a BPM range, check half-time against consecutive bars, and decide whether to change the project tempo.";
const playlistManual = "https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/playlist.htm";
const audioClipManual = "https://www.image-line.com/fl-studio-learning/fl-studio-online-manual/html/channels_audioclip.htm";

export function generateMetadata(): Metadata {
  const canonical = absoluteSiteUrl("/auto-detect-bpm-fl-studio");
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

export default function FlStudioTempoGuide() {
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
          <section className={`ss-lines inner-title ${styles.hero}`} aria-labelledby="fl-studio-title">
            <div className="ss-container">
              <h1 id="fl-studio-title">{title}</h1>
              <p className={styles.hint}>Time consecutive bars to compare a tempo estimate with half its BPM.</p>
              <TempoExample />
            </div>
          </section>
          <Section id="detect-tempo" title="1. Run Detect tempo on the Audio Clip">
            <p>Drag the original audio file into the Playlist to create an Audio Clip. Open the clip menu from the icon in the clip’s upper-left corner and choose <strong>Detect tempo</strong>. This estimates the tempo of the audio; the BPM in FL Studio’s toolbar is the current project tempo.</p>
            <p>See Image-Line’s <a href={playlistManual}>Playlist manual</a> for the clip menu and its <a href={audioClipManual}>Audio Clip manual</a> for clip and time-stretching controls.</p>
          </Section>
          <Section id="detection-range" title="2. Choose a range around your estimate">
            <p>Listen to a steady passage and tap the beat you would count aloud. If you count 20 beat intervals in 10 seconds, your estimate is about 120 BPM. In the tempo detection dialog, choose an offered range that contains 120 BPM, rather than one that tops out below it.</p>
            <p>If you can comfortably count the same passage at about 60 or 120 BPM, try a range around each reading. Note the result and decline the project-tempo change while you compare. A range helps narrow the search; it doesn’t tell you which pulse matches the musical bars.</p>
          </Section>
          <Section id="check-consecutive-bars" title="3. Check consecutive bars at both tempos">
            <p>Use a steady passage at the recording’s original speed. Find the first downbeat (beat one), then time from that downbeat to beat one immediately after the number of complete bars you counted. For eight bars, stop on the downbeat of bar nine, not on the last beat of bar eight. Leave pickups, leading silence, and the tail out of the measurement.</p>
            <p>In a scratch project or copy, compare both tempo grids without stretching the clip. Use the same meter as the passage and line up the first musical downbeat with a bar line, not necessarily the start edge of the clip. Follow the next several downbeats against consecutive bar lines and check whether the last downbeat lands early or late. If the mismatch grows, the grid tempo doesn’t match that passage. If all the hits are off by a similar amount, check the starting alignment first.</p>
            <p>At 120 BPM in 4/4, bar lines are two seconds apart; at 60 BPM they are four seconds apart. With the same starting point, every other 120 BPM bar line also falls on a 60 BPM bar line. Listen to the accents and phrase endings and check the intervening downbeats: a shared hit or a plausible detector reading alone doesn’t establish alignment. If the music’s tempo changes, check separate passages rather than treating one average as a grid for the whole file.</p>
          </Section>
          <Section id="project-tempo" title="4. Decide whether to change the project tempo" band>
            <p>When FL Studio asks whether to set the project tempo to the detected value, accept if the recording should set the pace for the arrangement and you’ve confirmed that value against the grid. If you declined while checking, you can set the verified tempo in the toolbar afterward. If the verified tempo differs from the estimate, use your verified value instead of accepting the estimate.</p>
            <p>Decline if an existing arrangement should keep its tempo or if you only need the BPM estimate. Keeping the project tempo does not by itself make the audio fit that grid. If you later need the clip to follow the project, handle that separately with the Audio Clip’s time-stretching controls.</p>
            <p>Image-Line reference: <a href={playlistManual}>Playlist and clip menu</a> · <a href={audioClipManual}>Audio Clips and time stretching</a>.</p>
          </Section>
        </main>
        <SiteFooter config={siteConfig} />
      </body>
    </html>
  );
}
