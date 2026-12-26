'use client';

import { usePathname } from 'next/navigation';
import { Footer, Header } from '@/components/Layout';
import type { SiteConfig } from '@/lib/site-config';
import { uiStringsFor } from '@/lib/ui-strings';
import GoogleSignIn from './GoogleSignIn';
import { FeaturedDirectories } from './FeaturedDirectories';

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

export function SiteHeader({ config }: { config: SiteConfig }) {
  const pathname = usePathname();
  const currentPath = pathname == null ? null : normalizePath(pathname);
  const t = uiStringsFor(config.language);
  return <>
    <a className="site-skip" href="#main-content">{t.siteSkip}</a>
    <Header menuLabel={t.siteMenu} brand={<a className="site-brand" href="/" aria-current={currentPath === '/' ? 'page' : undefined}>
      {config.brandLogo && <img src={config.brandLogo} alt="" width={32} height={32} />}
      <span>{config.brandName}</span>
    </a>} actions={<GoogleSignIn/>} links={config.nav.map(link => <a key={link.href} href={link.href} aria-current={currentPath === normalizePath(link.href) ? 'page' : undefined}>{link.label}</a>)} />
  </>;
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return <Footer smallprint={config.footerNote && <p>{config.footerNote}</p>} featured={<FeaturedDirectories />}>
    <p className="site-brand">{config.brandName}</p>
    {config.footerGroups?.map(group => <nav key={group.title} aria-label={group.title}>
      <h2>{group.title}</h2>
      <ul>{group.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
    </nav>)}
  </Footer>;
}
