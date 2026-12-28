import type { Metadata } from "next";
import { Section } from "@/components/Layout";
import { recipeStyles } from "@/components/native/recipe-styles";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { shareCard } from "@/lib/share-card";
import { absoluteSiteUrl, isPreviewDeployment, ogLocaleFor, siteConfig } from "@/lib/site-config";
import { staticAssetHref } from "@/lib/static-assets";

const title = "How to Find the Original BPM of a Clip in Ableton Live";
const description = "Find the original sample in Ableton Live, tell its BPM apart from the warped playback tempo, and check both with an eight-bar example.";

export function generateMetadata(): Metadata {
  const canonical = absoluteSiteUrl("/ableton-find-bpm-of-clip");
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

export default function AbletonClipBpmGuide() {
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
      <body data-composition="native-authored">
        <SiteHeader config={siteConfig} />
        <main id="main-content" tabIndex={-1} className="inner-page">
          <Section
            level={1}
            className="inner-title"
            title={title}
            lead="Start with the source recording: a clip synced to your Set can play at a different tempo from the original file."
          />
          <Section id="find-original-sample" title="Find the original sample in Clip View">
            <p>This guide is for clips already in your Set. If Live didn’t detect the tempo when you dragged in a new recording, <a href="/ableton-auto-detect-bpm">troubleshoot automatic BPM detection on import</a> instead.</p>
            <p>Double-click the audio clip in Session or Arrangement View to open Clip View. Right-click the waveform and choose <strong>Show in Browser</strong> to locate the sample Live is using. From the Browser, you can reveal the file in Finder or Explorer. If you froze, flattened, consolidated, or replaced the clip, the file Live points to may already be processed. For the original tempo, go back to the recording you imported.</p>
          </Section>
          <Section id="warp-and-tempo" title="Tell the clip estimate apart from the Set tempo">
            <p>In Clip View, <strong>Seg. BPM</strong> (Segment BPM), when shown, describes how Live interprets the tempo of the source audio around the selected Warp Marker. Treat it as an estimate for that segment, not proof of the tempo of the entire file.</p>
            <p>When <strong>Warp</strong> is on and the clip follows the Set, Live stretches or compresses the audio to fit the Set&apos;s tempo. The tempo in the top bar is then the playback tempo, not necessarily the source BPM. With Warp off, the clip plays at its source speed.</p>
          </Section>
          <Section id="eight-bar-example" title="Time the same eight bars at both speeds">
            <p>Pick eight complete bars in 4/4. Time from the first downbeat to the downbeat that would start bar nine, not to the last beat of bar eight. Use those same musical boundaries in both versions, leaving out any pickup, leading silence, or tail.</p>
            <p>Eight bars with four beats each gives <strong>8 × 4 = 32 beats</strong>. To get BPM, multiply the beat count by 60 and divide by the elapsed seconds.</p>
            <p><strong>Original recording:</strong> The eight bars take 20 seconds. <strong>32 × 60 ÷ 20 = 96 BPM</strong>.</p>
            <p><strong>Synced playback:</strong> The same eight bars take 16 seconds when warped to a 120 BPM Set. <strong>32 × 60 ÷ 16 = 120 BPM</strong>.</p>
          </Section>
          <Section id="check-original-file" title="Check the original file, not the synced export" band>
            <p>If you export the warped playback, the exported file can measure at the Set tempo: 120 BPM in this example, even though the original is 96 BPM. <a href="/bpm-finder">Open BPM Finder</a> and choose the original audio file to check its tempo against your count.</p>
          </Section>
        </main>
        <SiteFooter config={siteConfig} />
      </body>
    </html>
  );
}
