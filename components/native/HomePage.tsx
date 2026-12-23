import PlanCards from './PlanCards';
import { Closing, Faq, HeroTool, inline, Section } from '@/components/Layout';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';
import { TempoTool } from './TempoTool';

export default function HomePage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  return <>
    <SiteHeader config={config} />
    <main
      id="main-content"
      tabIndex={-1}
      className="[&>.ss-hero]:gap-3! [&>.ss-hero]:pt-6! sm:[&>.ss-hero]:pt-8! [&>.ss-hero>.ss-hero-intro]:mb-0!
        max-sm:[&_.tempo-drop:not(.has-file):has(>.tempo-secondary)]:min-h-48! max-sm:[&_.tempo-drop:not(.has-file):has(>.tempo-secondary)]:gap-3! max-sm:[&_.tempo-drop:not(.has-file):has(>.tempo-secondary)]:py-4!
        max-[360px]:[body:has(&)_.ss-header-row]:gap-2! max-[360px]:[body:has(&)_.ss-header-row_.site-brand]:min-w-0! max-[360px]:[body:has(&)_.ss-header-row_.site-brand]:shrink!"
    >
      <HeroTool title={content.h1} intro={content.heroText}>
        <TempoTool t={t} />
        {'toolSummary' in content && typeof content.toolSummary === 'string' && <p>{content.toolSummary}</p>}
      </HeroTool>
      {content.sections.map((section) => {
        if (section.id === 'start') return <Closing key={section.id} id={section.id} title={section.title} action={<a className="ss-button" href="#tool">{t.homeReturn}</a>} />;
        const entries = section.steps ?? section.items;
        const table = section.table;
        return <Section key={section.id} id={section.id === 'tool' ? 'tempo-guide' : section.id} title={section.title} lead={section.body} band={section.id === 'pace-examples'}>
          {entries && (section.steps ? <ol className="home-notes">{entries.map((entry) => <li key={entry.title}><h3>{entry.title}</h3><p>{inline(entry.body)}</p></li>)}</ol> : <div className="home-notes">{entries.map((entry: { title: string; body: string; details?: string[] }) => <div key={entry.title}><h3>{entry.title}</h3><p>{inline(entry.body)}</p>{entry.details?.map((detail) => <p key={detail}>{inline(detail)}</p>)}</div>)}</div>)}
          {table && <div className="comparison-table"><table><caption>{table.caption}</caption><thead><tr>{table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => <tr key={index}>{row.cells.map((cell, column) => <td key={column}>{column === 0 && row.sourceUrl ? <a href={row.sourceUrl}>{cell}</a> : cell}</td>)}</tr>)}</tbody></table>{table.lastCheckedAt && <p>{t.homeChecked} <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time></p>}</div>}

        </Section>;
      })}
      <Section id="plans" title="Choose your processing allowance" lead="Free: one use of each tool per day, up to 10 MB and 3 minutes per file. Choose Pro or Pro+ for larger files and monthly allowances."><PlanCards/></Section>
      <Section id="faq" title="BPM Changer questions"><Faq items={content.faq ?? []}/></Section>
    </main>
    <SiteFooter config={config} />
  </>;
}
