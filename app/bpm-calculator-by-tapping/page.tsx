import type { Metadata } from "next";
import { Section } from "@/components/Layout";
import { recipeStyles } from "@/components/native/recipe-styles";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { shareCard } from "@/lib/share-card";
import { absoluteSiteUrl, isPreviewDeployment, ogLocaleFor, siteConfig } from "@/lib/site-config";
import { staticAssetHref } from "@/lib/static-assets";
import { TapCalculator, TapExample } from "./TapCalculator";
import styles from "./tapping.module.css";

export const dynamic = "force-static";

const title = "BPM Calculator by Tapping";
const description = "Use this BPM calculator by tapping along to live music or playback on another device. See beats per minute instantly without uploading an audio file.";
const canonical = "https://bpmchanger.com/bpm-calculator-by-tapping";

export function generateMetadata(): Metadata {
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
    openGraph: { type: "website", url: canonical, siteName: siteConfig.brandName, locale: ogLocaleFor("en"), title, description, images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images },
  };
}

export default function TapBpmPage() {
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
      <body data-composition="native-authored" className={styles.page}>
        <SiteHeader config={siteConfig} />
        <main id="main-content" tabIndex={-1} className="inner-page">
          <section className={`ss-lines inner-title ${styles.hero}`} aria-labelledby="tap-bpm-title">
            <div className="ss-container">
              <h1 id="tap-bpm-title">{title}</h1>
              <p className={styles.hint}>Tap along to live music or music playing on another device—no audio file needed.</p>
              <TapCalculator />
            </div>
          </section>
          <Section id="how-to-calculate-bpm" title="How do you calculate BPM by tapping?">
            <p>Tap once per beat through a steady part of the music. Multiply the number of intervals by 60, then divide by the seconds from the first tap to the last. Five taps make four intervals. Use Reset before measuring a different passage.</p>
          </Section>
          <Section id="tap-timing-example" title="Try the tap timing example">
            <TapExample />
          </Section>
          <Section id="half-or-double-tempo" title="Why is the result half or double the tempo?">
            <p><strong>Half speed:</strong> Tapping every other beat gives half the BPM. If you were skipping beats, double the result or reset and tap on every beat.</p>
            <p><strong>Double speed:</strong> Tapping twice per beat gives twice the BPM. If you were tapping subdivisions, halve the result or reset and tap once per beat.</p>
            <p>To check which pulse fits, time complete bars from the first downbeat to the downbeat after the final bar. Multiply bars by beats per bar to get the beat count, then multiply by 60 and divide by the elapsed seconds. In 4/4, a bar takes 2 seconds at 120 BPM or 4 seconds at 60 BPM.</p>
            <p>If you’re comparing your taps with a recording in Live, <a href="/ableton-auto-detect-bpm">check why ableton live’s tempo estimate differs from your taps</a>.</p>
            <p>Have a recording instead? <a href="/bpm-finder">Return to BPM Finder to estimate its tempo from the file</a>. Working in a DAW? <a href="/auto-detect-bpm-fl-studio">See how to detect BPM and check it against bars in FL Studio</a>.</p>
          </Section>
        </main>
        <SiteFooter config={siteConfig} />
      </body>
    </html>
  );
}
