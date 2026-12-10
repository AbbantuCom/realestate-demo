'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { CONTACT_TOPICS, SENDER_ROLES, CONTACT_METHODS, CONTACT_LIMITS, validateContact } from '@/lib/fields';

const ORDER = ['topic', 'name', 'company', 'email', 'contactMethod', 'phone', 'message', 'consent'];

function Err({ msg, id }) {
  if (!msg) return null;
  return (
    <div className="field-error" id={id} role="alert">
      <i className="bi bi-exclamation-circle" aria-hidden="true" />
      {msg}
    </div>
  );
}

export default function ContactForm({ initialTopic = '', source = 'website' }) {
  const [f, setF] = useState({
    topic: initialTopic, senderRole: '', name: '', company: '', email: '', phone: '', contactMethod: 'email', message: '', consent: false, nickname: '',
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, done: false, message: '' });
  const formRef = useRef(null);

  const set = (k, v) => {
    setF(prev => ({ ...prev, [k]: v }));
    setErrors(e => {
      if (!e[k] && !(k === 'contactMethod' && e.phone)) return e;
      const next = { ...e, [k]: undefined };
      if (k === 'contactMethod') next.phone = undefined;
      return next;
    });
  };

  const focusFirst = errs => {
    const first = ORDER.find(k => errs[k]);
    if (!first || !formRef.current) return;
    const el = formRef.current.querySelector(`[data-field="${first}"]`);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); const input = el.querySelector('input,select,textarea'); if (input) setTimeout(() => input.focus({ preventScroll: true }), 300); }
  };

  async function submit(e) {
    e.preventDefault();
    const { errors: errs } = validateContact(f);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setState(s => ({ ...s, message: 'Please check the highlighted fields.' }));
      focusFirst(errs);
      return;
    }
    setState({ busy: true, done: false, message: '' });
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, source }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) {
        if (body.errors) { setErrors(body.errors); focusFirst(body.errors); }
        setState({ busy: false, done: false, message: body.message || 'Something went wrong. Please try again.' });
        return;
      }
      setState({ busy: false, done: true, message: '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setState({ busy: false, done: false, message: 'We could not reach the server. Check your connection and try again.' });
    }
  }

  if (state.done) {
    const first = f.name.split(' ')[0];
    const how = f.contactMethod === 'email' ? `by email at ${f.email.trim().toLowerCase()}` : f.contactMethod === 'whatsapp' ? 'on WhatsApp' : 'by phone';
    return (
      <div className="success-card" role="status">
        <div className="ok-icon"><i className="bi bi-check2" aria-hidden="true" /></div>
        <h2 className="mb-3">Thank you, {first}. Your message is with the WeGaat team.</h2>
        <p className="lead-wg">We will reply {how}.</p>
        <div className="d-flex gap-2 justify-content-center flex-wrap mt-4">
          <Link className="btn btn-wg" href="/">Back to WeGaat</Link>
          <Link className="btn btn-line" href={source === 'demo' ? '/join?ref=demo' : '/join'}>Join the wish list</Link>
        </div>
      </div>
    );
  }

  const inv = k => (errors[k] ? ' is-invalid' : '');
  const aria = k => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `err-${k}` } : {});
  const phoneNeeded = f.contactMethod === 'phone' || f.contactMethod === 'whatsapp';

  return (
    <form ref={formRef} className="join-form" onSubmit={submit} noValidate>
      {source === 'demo' ? (
        <div className="notice mb-4"><i className="bi bi-laptop" aria-hidden="true" /><span>You came from the WeGaat demo. This form is real: your message goes to the WeGaat team.</span></div>
      ) : null}

      <section className="form-block" data-field="topic">
        <h2>What is your message about?</h2>
        <p className="block-sub ms-0">So the right person on the team answers.</p>
        <div className="chips" role="radiogroup" aria-label="Topic">
          {CONTACT_TOPICS.map(t => (
            <label key={t.value} className={`chip${f.topic === t.value ? ' active' : ''}`}>
              <input type="radio" name="topic" value={t.value} checked={f.topic === t.value} onChange={() => set('topic', t.value)} />
              <i className={`bi ${t.icon}`} aria-hidden="true" />
              {t.label}
            </label>
          ))}
        </div>
        <Err msg={errors.topic} id="err-topic" />
      </section>

      <section className="form-block">
        <h2>Your details</h2>
        <p className="block-sub ms-0">How we can reach you with an answer.</p>
        <div className="row g-3">
          <div className="col-md-6" data-field="name">
            <label className="form-label" htmlFor="name">Your name</label>
            <input id="name" className={`form-control${inv('name')}`} value={f.name} onChange={e => set('name', e.target.value)} autoComplete="name" maxLength={CONTACT_LIMITS.name} {...aria('name')} />
            <Err msg={errors.name} id="err-name" />
          </div>
          <div className="col-md-6" data-field="company">
            <label className="form-label" htmlFor="company">Company <span className="opt">(optional)</span></label>
            <input id="company" className={`form-control${inv('company')}`} value={f.company} onChange={e => set('company', e.target.value)} autoComplete="organization" maxLength={CONTACT_LIMITS.company} {...aria('company')} />
            <Err msg={errors.company} id="err-company" />
          </div>
          <div className="col-md-6" data-field="email">
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className={`form-control${inv('email')}`} value={f.email} onChange={e => set('email', e.target.value)} autoComplete="email" inputMode="email" maxLength={CONTACT_LIMITS.email} {...aria('email')} />
            <Err msg={errors.email} id="err-email" />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="senderRole">You are <span className="opt">(optional)</span></label>
            <select id="senderRole" className="form-select" value={f.senderRole} onChange={e => set('senderRole', e.target.value)}>
              <option value="">Choose one</option>
              {SENDER_ROLES.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="col-12" data-field="contactMethod">
            <span className="form-label d-block" id="cmLbl">How should we reply?</span>
            <div className="chips" role="radiogroup" aria-labelledby="cmLbl">
              {CONTACT_METHODS.map(c => (
                <label key={c.value} className={`chip${f.contactMethod === c.value ? ' active' : ''}`}>
                  <input type="radio" name="contactMethod" value={c.value} checked={f.contactMethod === c.value} onChange={() => set('contactMethod', c.value)} />
                  <i className={`bi ${c.icon}`} aria-hidden="true" />
                  {c.label}
                </label>
              ))}
            </div>
            <Err msg={errors.contactMethod} id="err-contactMethod" />
          </div>
          <div className="col-md-6" data-field="phone">
            <label className="form-label" htmlFor="phone">Phone number {phoneNeeded ? null : <span className="opt">(optional)</span>}</label>
            <input id="phone" type="tel" className={`form-control${inv('phone')}`} value={f.phone} onChange={e => set('phone', e.target.value)} placeholder="+256 700 123 456" autoComplete="tel" inputMode="tel" maxLength={CONTACT_LIMITS.phone} {...aria('phone')} />
            <Err msg={errors.phone} id="err-phone" />
          </div>
        </div>
      </section>

      <section className="form-block">
        <h2>Your message</h2>
        <p className="block-sub ms-0">Tell us what you would like to know or discuss.</p>
        <div data-field="message">
          <label className="visually-hidden" htmlFor="message">Message</label>
          <textarea id="message" className={`form-control${inv('message')}`} rows={6} value={f.message} onChange={e => set('message', e.target.value)} maxLength={CONTACT_LIMITS.message} placeholder="For example: we have two developments in Kira and would like a walkthrough for our sales team." {...aria('message')} />
          <div className="small text-grey mt-1 text-end">{f.message.length} / {CONTACT_LIMITS.message}</div>
          <Err msg={errors.message} id="err-message" />
        </div>
        <div className="form-check mt-3" data-field="consent">
          <input className={`form-check-input${inv('consent')}`} type="checkbox" id="consent" checked={f.consent} onChange={e => set('consent', e.target.checked)} {...aria('consent')} />
          <label className="form-check-label" htmlFor="consent">WeGaat may contact me to answer this message, using the details above.</label>
          <Err msg={errors.consent} id="err-consent" />
        </div>
      </section>

      <div className="hp" aria-hidden="true">
        <label htmlFor="nickname">Leave this empty</label>
        <input id="nickname" tabIndex={-1} autoComplete="off" value={f.nickname} onChange={e => set('nickname', e.target.value)} />
      </div>

      {state.message ? <div className="alert-wg mb-3" role="alert">{state.message}</div> : null}
      <div className="form-submit">
        <button className="btn btn-wg btn-lg" type="submit" disabled={state.busy}>
          {state.busy ? (<><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Sending</>) : 'Send message'}
        </button>
        <span className="small text-grey">We use your details only to reply to this message.</span>
      </div>
    </form>
  );
}
