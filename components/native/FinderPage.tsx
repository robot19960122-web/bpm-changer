import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import {Section,Faq,inline} from '@/components/Layout';
import BpmFinder from './BpmFinder';
import PlanCards from './PlanCards';
import type { NativeRouteProps } from './registry';
export default function FinderPage({content,config}:NativeRouteProps) {
 return <><SiteHeader config={config}/><main
   id="main-content"
   tabIndex={-1}
   className="finder-page max-[360px]:[body:has(&)_.ss-header-row]:gap-2! max-[360px]:[body:has(&)_.ss-header-row_.site-brand]:min-w-0! max-[360px]:[body:has(&)_.ss-header-row_.site-brand]:shrink!"
 ><section className="finder-hero ss-container w-full! pt-6! sm:pt-8! max-sm:[&_.tempo-drop:has(>.tempo-secondary)]:min-h-48! max-sm:[&_.tempo-drop:has(>.tempo-secondary)]:gap-3! max-sm:[&_.tempo-drop:has(>.tempo-secondary)]:py-4!">
   <h1 className="mb-3!">{content.h1}</h1>
   <BpmFinder/>
   <p className="mt-4 mb-0!">Listening to live music or playing it on another device? <a href="/bpm-calculator-by-tapping">Tap the beat to find BPM</a> without an audio file.</p>
   <p className="ss-lead mt-4 mb-0!">{content.heroText}</p>
 </section>{content.sections.map(section=><Section key={section.id} id={section.id} title={section.title} lead={section.body} band={section.id==='finder-limits'}>{section.items && <div className="home-notes">{section.items.map(item=><article key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></article>)}</div>}</Section>)}<Section id="plans" title="Find your practice plan" lead="Use the free BPM Finder once per day, or choose Pro and Pro+ for larger monthly allowances."><PlanCards/></Section><Section id="faq" title="BPM Finder questions"><Faq items={content.faq ?? []}/></Section></main><SiteFooter config={config}/></>;
}
