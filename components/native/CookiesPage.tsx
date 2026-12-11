import { Section } from '@/components/Layout';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';

export default function CookiesPage({ route, content, config }: NativeRouteProps) {
  return <>
    <SiteHeader config={config} currentPath={route.path} />
    <main id="main-content" tabIndex={-1} className="inner-page cookies-page">
      <Section level={1} title={content.h1} lead={content.heroText} className="inner-title" />
      {content.sections.map((section, index) => <Section key={section.id} id={section.id} title={section.title} lead={section.body} band={index === 0} className="cookie-statement" />)}
    </main>
    <SiteFooter config={config} />
  </>;
}
