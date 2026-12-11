'use client';
import { useState, type FormEvent } from 'react';
import { Field, Fields, PrimaryAction, Section, inline } from '@/components/Layout';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const [state, setState] = useState<'idle' | 'sending' | 'saved' | 'limited' | 'failed'>('idle');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setState('sending');
    try {
      const response = await fetch('/api/_site/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: data.get('email'), message: data.get('message') }) });
      if (response.status === 201 && (await response.json()).ok === true) {
        form.reset();
        setState('saved');
      } else setState(response.status === 429 ? 'limited' : 'failed');
    } catch { setState('failed'); }
  }
  return <>
    <SiteHeader config={config} currentPath={route.path} />
    <main id="main-content" tabIndex={-1} className="inner-page contact-page">
      <Section level={1} title={content.h1} lead={content.heroText} className="inner-title" />
      <div className="contact-layout">
        <form data-shipsite-contact className="contact-form" onSubmit={submit} aria-busy={state === 'sending'}>
          <Fields>
            <Field label={t.contactEmail} htmlFor="contact-email"><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} readOnly={state === 'sending'} /></Field>
            <Field label={t.contactMessage} htmlFor="contact-message"><textarea id="contact-message" name="message" rows={6} required maxLength={2000} readOnly={state === 'sending'} /></Field>
          </Fields>
          <PrimaryAction type="submit" disabled={state === 'sending'}>{state === 'sending' ? t.contactSending : t.contactSend}</PrimaryAction>
          <p data-shipsite-status role="status" aria-live="polite">{state === 'saved' ? t.contactSaved : state === 'limited' ? t.contactLimited : state === 'failed' ? t.contactFailed : ''}</p>
        </form>
        <div className="contact-help">{content.sections.map(section => <section key={section.id} id={section.id}><h2>{section.title}</h2><p>{inline(section.body)}</p></section>)}</div>
      </div>
    </main>
    <SiteFooter config={config} />
  </>;
}
