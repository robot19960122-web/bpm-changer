import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import {Section,Faq,inline} from '@/components/Layout';
import BpmFinder from './BpmFinder';
import PlanCards from './PlanCards';
import type { NativeRouteProps } from './registry';
export default function FinderPage({content,config}:NativeRouteProps) {
 return <><SiteHeader config={config}/><main id="main-content" tabIndex={-1} className="finder-page"><section className="finder-hero ss-container"><h1>{content.h1}</h1><p className="ss-lead">{content.heroText}</p><BpmFinder/></section>{content.sections.map(section=><Section key={section.id} id={section.id} title={section.title} lead={section.body} band={section.id==='finder-limits'}>{section.items && <div className="home-notes">{section.items.map(item=><article key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></article>)}</div>}</Section>)}<Section id="plans" title="Find your practice plan" lead="Use the free BPM Finder once per day, or compare proposed paid allowances. Paid plans are not available to purchase yet."><PlanCards/></Section><Section id="faq" title="BPM Finder questions"><Faq items={content.faq ?? []}/></Section></main><SiteFooter config={config}/></>;
}
