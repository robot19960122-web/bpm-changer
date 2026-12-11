import { Section } from '@/components/Layout';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';

export default function TermsPage({ route, content, config }: NativeRouteProps) {
  return <>
    <SiteHeader config={config} currentPath={route.path} />
    <main id="main-content" tabIndex={-1} className="inner-page terms-page">
      <Section level={1} title={content.h1} lead={content.heroText} band className="inner-title" />
      <article className="terms-reading">
        {content.sections.map(section => <Section key={section.id} id={section.id} title={section.title} lead={section.body} />)}
      </article>
    </main>
    <SiteFooter config={config} />
  </>;
}
