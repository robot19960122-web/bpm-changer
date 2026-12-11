import { Section, inline } from '@/components/Layout';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';

export default function AboutPage({ content, config }: NativeRouteProps) {
  return <>
    <SiteHeader config={config} />
    <main id="main-content" tabIndex={-1} className="inner-page about-page">
      <Section level={1} title={content.h1} lead={content.heroText} band className="inner-title" />
      {content.sections.map(section => {
        const aside = section.items?.map(item => (
          <div className="about-note" key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></div>
        ));
        return <Section key={section.id} id={section.id} title={section.title} lead={section.body} className="about-section" aside={aside} />;
      })}
    </main>
    <SiteFooter config={config} />
  </>;
}
