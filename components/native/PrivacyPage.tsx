import { Section, inline } from '@/components/Layout';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';

export default function PrivacyPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  return <>
    <SiteHeader config={config} currentPath={route.path} />
    <main id="main-content" tabIndex={-1} className="inner-page privacy-page">
      <Section level={1} title={content.h1} lead={content.heroText} band className="inner-title" />
      <div className="policy-layout">
        <nav className="policy-index" aria-label={t.policyIndex}>
          <p>{t.policyIndex}</p>
          <ul>{content.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ul>
        </nav>
        <div className="policy-text">{content.sections.map(section => <section key={section.id} id={section.id}><h2>{section.title}</h2><p>{inline(section.body)}</p></section>)}</div>
      </div>
    </main>
    <SiteFooter config={config} />
  </>;
}
