'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  BUSINESS_TYPES, SHOWCASE, PORTFOLIO, TEAM_SIZES, TIMELINES, CONTACT_METHODS, CONTACT_TIMES, HEARD_FROM, validateEntry,
} from '@/lib/fields';

const ORDER = ['businessType', 'companyName', 'contactName', 'role', 'email', 'phone', 'whatsapp', 'city', 'country', 'website', 'showcase', 'portfolio', 'teamSize', 'timeline', 'contactMethod', 'message', 'consent'];

function Err({ msg, id }) {
  if (!msg) return null;
  return (
    <div className="field-error" id={id} role="alert">
      <i className="bi bi-exclamation-circle" aria-hidden="true" />
      {msg}
    </div>
  );
}

export default function JoinForm({ initialType = '', source = 'website' }) {
  const [f, setF] = useState({
    businessType: initialType, companyName: '', contactName: '', role: '', email: '', phone: '', whatsappSame: true, whatsapp: '',
    city: '', country: 'Uganda', website: '', showcase: [], portfolio: '', teamSize: '', timeline: '', contactMethod: '',
    contactTime: 'Any time', heardFrom: source === 'demo' ? 'The WeGaat demo' : '', message: '', consent: false, nickname: '',
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ busy: false, done: false, updated: false, message: '' });
  const formRef = useRef(null);

  const set = (k, v) => {
    setF(prev => {
      const next = { ...prev, [k]: v };
      if (k === 'businessType' && v !== prev.businessType) { next.showcase = []; next.portfolio = ''; }
      return next;
    });
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };
  const toggle = item => set('showcase', f.showcase.includes(item) ? f.showcase.filter(s => s !== item) : [...f.showcase, item]);

  const focusFirst = errs => {
    const first = ORDER.find(k => errs[k]);
    if (!first || !formRef.current) return;
    const el = formRef.current.querySelector(`[data-field="${first}"]`);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); const input = el.querySelector('input,select,textarea'); if (input) setTimeout(() => input.focus({ preventScroll: true }), 300); }
  };

  async function submit(e) {
    e.preventDefault();
    const { errors: errs } = validateEntry(f);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setState(s => ({ ...s, message: 'Please check the highlighted fields.' }));
      focusFirst(errs);
      return;
    }
    setState({ busy: true, done: false, updated: false, message: '' });
    try {
      const res = await fetch('/api/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, source }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) {
        if (body.errors) { setErrors(body.errors); focusFirst(body.errors); }
        setState({ busy: false, done: false, updated: false, message: body.message || 'Something went wrong. Please try again.' });
        return;
      }
      setState({ busy: false, done: true, updated: Boolean(body.updated), message: '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setState({ busy: false, done: false, updated: false, message: 'We could not reach the server. Check your connection and try again.' });
    }
  }

  if (state.done) {
    const first = f.contactName.split(' ')[0];
    const how = (CONTACT_METHODS.find(c => c.value === f.contactMethod) || {}).label || 'your preferred method';
    return (
      <div className="success-card" role="status">
        <div className="ok-icon"><i className="bi bi-check2" aria-hidden="true" /></div>
        <h2 className="mb-3">{state.updated ? `Thank you, ${first}. Your details are updated.` : `Thank you, ${first}. You are on the list.`}</h2>
        <p className="lead-wg">
          {state.updated
            ? `${f.companyName} was already on the WeGaat wish list, so we updated it with what you just sent.`
            : `We have received the request for ${f.companyName}.`}{' '}
          A member of the WeGaat team will contact you by {how.toLowerCase()} to set up your storefront.
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap mt-4">
          <Link className="btn btn-wg" href="/">Back to WeGaat</Link>
        </div>
      </div>
    );
  }

  const type = f.businessType;
  const inv = k => (errors[k] ? ' is-invalid' : '');
  const aria = k => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `err-${k}` } : {});

  return (
    <form ref={formRef} className="join-form" onSubmit={submit} noValidate>
      {source === 'demo' ? (
        <div className="notice mb-4"><i className="bi bi-laptop" aria-hidden="true" /><span>You came from the WeGaat demo. Tell us about your real business and we will set up the real thing with you.</span></div>
      ) : null}

      <section className="form-block" data-field="businessType">
        <h2><span className="num">1</span>What kind of business are you?</h2>
        <p className="block-sub">The rest of the form adapts to your choice.</p>
        <p className="tap-hint"><i className="bi bi-hand-index-thumb" aria-hidden="true" /><span>Tap or click below to specify what kind of business you are.</span></p>
        <div className="type-cards" role="radiogroup" aria-label="Business type">
          {BUSINESS_TYPES.map(t => (
            <label key={t.value} className={`type-card${type === t.value ? ' active' : ''}`}>
              <input type="radio" name="businessType" value={t.value} checked={type === t.value} onChange={() => set('businessType', t.value)} />
              <i className={`bi ${t.icon}`} aria-hidden="true" />
              <strong>{t.label}</strong>
              <span>{t.blurb}</span>
              <em className="type-card-cta" aria-hidden="true">{type === t.value ? 'Selected' : <><span className="tap-word-touch">Tap</span><span className="tap-word-mouse">Click</span> to choose</>}</em>
            </label>
          ))}
        </div>
        <Err msg={errors.businessType} id="err-businessType" />
      </section>

      <section className="form-block">
        <h2><span className="num">2</span>About you and your company</h2>
        <p className="block-sub">Who we should speak to when we get in touch.</p>
        <div className="row g-3">
          <div className="col-12" data-field="companyName">
            <label className="form-label" htmlFor="companyName">Company or trading name</label>
            <input id="companyName" className={`form-control${inv('companyName')}`} value={f.companyName} onChange={e => set('companyName', e.target.value)} autoComplete="organization" maxLength={120} {...aria('companyName')} />
            <Err msg={errors.companyName} id="err-companyName" />
          </div>
          <div className="col-md-6" data-field="contactName">
            <label className="form-label" htmlFor="contactName">Your full name</label>
            <input id="contactName" className={`form-control${inv('contactName')}`} value={f.contactName} onChange={e => set('contactName', e.target.value)} autoComplete="name" maxLength={100} {...aria('contactName')} />
            <Err msg={errors.contactName} id="err-contactName" />
          </div>
          <div className="col-md-6" data-field="role">
            <label className="form-label" htmlFor="role">Your role <span className="opt">(optional)</span></label>
            <input id="role" className={`form-control${inv('role')}`} value={f.role} onChange={e => set('role', e.target.value)} placeholder="For example: Sales Director" autoComplete="organization-title" maxLength={80} {...aria('role')} />
            <Err msg={errors.role} id="err-role" />
          </div>
          <div className="col-md-6" data-field="email">
            <label className="form-label" htmlFor="email">Work email</label>
            <input id="email" type="email" className={`form-control${inv('email')}`} value={f.email} onChange={e => set('email', e.target.value)} autoComplete="email" inputMode="email" maxLength={160} {...aria('email')} />
            <Err msg={errors.email} id="err-email" />
          </div>
          <div className="col-md-6" data-field="phone">
            <label className="form-label" htmlFor="phone">Phone number</label>
            <input id="phone" type="tel" className={`form-control${inv('phone')}`} value={f.phone} onChange={e => set('phone', e.target.value)} placeholder="+256 700 123 456" autoComplete="tel" inputMode="tel" maxLength={40} {...aria('phone')} />
            <Err msg={errors.phone} id="err-phone" />
          </div>
          <div className="col-12" data-field="whatsapp">
            <div className="form-check">
              <input className="form-check-input" type="checkbox" id="whatsappSame" checked={f.whatsappSame} onChange={e => set('whatsappSame', e.target.checked)} />
              <label className="form-check-label" htmlFor="whatsappSame">My WhatsApp number is the same as my phone number</label>
            </div>
            {!f.whatsappSame ? (
              <div className="mt-2">
                <label className="form-label" htmlFor="whatsapp">WhatsApp number</label>
                <input id="whatsapp" type="tel" className={`form-control${inv('whatsapp')}`} value={f.whatsapp} onChange={e => set('whatsapp', e.target.value)} placeholder="+256 700 123 456" inputMode="tel" maxLength={40} {...aria('whatsapp')} />
                <Err msg={errors.whatsapp} id="err-whatsapp" />
              </div>
            ) : null}
          </div>
          <div className="col-md-6" data-field="city">
            <label className="form-label" htmlFor="city">City or area</label>
            <input id="city" className={`form-control${inv('city')}`} value={f.city} onChange={e => set('city', e.target.value)} placeholder="For example: Kampala, Kololo" autoComplete="address-level2" maxLength={80} {...aria('city')} />
            <Err msg={errors.city} id="err-city" />
          </div>
          <div className="col-md-6" data-field="country">
            <label className="form-label" htmlFor="country">Country</label>
            <input id="country" className={`form-control${inv('country')}`} value={f.country} onChange={e => set('country', e.target.value)} autoComplete="country-name" maxLength={60} {...aria('country')} />
            <Err msg={errors.country} id="err-country" />
          </div>
          <div className="col-12" data-field="website">
            <label className="form-label" htmlFor="website">Website or social media <span className="opt">(optional)</span></label>
            <input id="website" className={`form-control${inv('website')}`} value={f.website} onChange={e => set('website', e.target.value)} placeholder="yourcompany.com or @yourcompany" autoComplete="url" maxLength={200} {...aria('website')} />
            <Err msg={errors.website} id="err-website" />
          </div>
        </div>
      </section>

      <section className="form-block">
        <h2><span className="num">3</span>What you would showcase</h2>
        <p className="block-sub">{type ? 'Helps us prepare your storefront before we call.' : 'Choose your business type above to see more options.'}</p>
        <div className="row g-3">
          {type ? (<>
            <div className="col-12" data-field="showcase">
              <span className="form-label d-block" id="showcaseLbl">Choose all that apply</span>
              <div className="chips" role="group" aria-labelledby="showcaseLbl">
                {SHOWCASE[type].map(s => (
                  <label key={s} className={`chip${f.showcase.includes(s) ? ' active' : ''}`}>
                    <input type="checkbox" checked={f.showcase.includes(s)} onChange={() => toggle(s)} />
                    {f.showcase.includes(s) ? <i className="bi bi-check2" aria-hidden="true" /> : null}
                    {s}
                  </label>
                ))}
              </div>
              <Err msg={errors.showcase} id="err-showcase" />
            </div>
            <div className="col-md-6" data-field="portfolio">
              <label className="form-label" htmlFor="portfolio">{PORTFOLIO[type].label}</label>
              <select id="portfolio" className={`form-select${inv('portfolio')}`} value={f.portfolio} onChange={e => set('portfolio', e.target.value)} {...aria('portfolio')}>
                <option value="">Choose one</option>
                {PORTFOLIO[type].options.map(o => <option key={o}>{o}</option>)}
              </select>
              <Err msg={errors.portfolio} id="err-portfolio" />
            </div>
          </>) : null}
            <div className="col-md-6" data-field="teamSize">
              <label className="form-label" htmlFor="teamSize">People who would use WeGaat</label>
              <select id="teamSize" className={`form-select${inv('teamSize')}`} value={f.teamSize} onChange={e => set('teamSize', e.target.value)} {...aria('teamSize')}>
                <option value="">Choose one</option>
                {TEAM_SIZES.map(o => <option key={o}>{o}</option>)}
              </select>
              <Err msg={errors.teamSize} id="err-teamSize" />
            </div>
            <div className="col-md-6" data-field="timeline">
              <label className="form-label" htmlFor="timeline">When would you like to start?</label>
              <select id="timeline" className={`form-select${inv('timeline')}`} value={f.timeline} onChange={e => set('timeline', e.target.value)} {...aria('timeline')}>
                <option value="">Choose one</option>
                {TIMELINES.map(o => <option key={o}>{o}</option>)}
              </select>
              <Err msg={errors.timeline} id="err-timeline" />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="heardFrom">How did you hear about WeGaat? <span className="opt">(optional)</span></label>
              <select id="heardFrom" className="form-select" value={f.heardFrom} onChange={e => set('heardFrom', e.target.value)}>
                <option value="">Choose one</option>
                {HEARD_FROM.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
        </div>
      </section>

      <section className="form-block">
        <h2><span className="num">4</span>How should we reach you?</h2>
        <p className="block-sub">We will contact you this way to set you up.</p>
        <div className="row g-3">
          <div className="col-12" data-field="contactMethod">
            <span className="form-label d-block" id="cmLbl">Preferred contact</span>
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
          <div className="col-md-6">
            <label className="form-label" htmlFor="contactTime">Best time to reach you</label>
            <select id="contactTime" className="form-select" value={f.contactTime} onChange={e => set('contactTime', e.target.value)}>
              {CONTACT_TIMES.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="col-12" data-field="message">
            <label className="form-label" htmlFor="message">Anything else we should know? <span className="opt">(optional)</span></label>
            <textarea id="message" className={`form-control${inv('message')}`} rows={4} value={f.message} onChange={e => set('message', e.target.value)} maxLength={1500} placeholder="For example: the projects you are selling now, or questions about WeGaat." {...aria('message')} />
            <div className="small text-grey mt-1 text-end">{f.message.length} / 1500</div>
            <Err msg={errors.message} id="err-message" />
          </div>
          <div className="col-12" data-field="consent">
            <div className="form-check">
              <input className={`form-check-input${inv('consent')}`} type="checkbox" id="consent" checked={f.consent} onChange={e => set('consent', e.target.checked)} {...aria('consent')} />
              <label className="form-check-label" htmlFor="consent">WeGaat may contact me about joining the platform, using the details above.</label>
            </div>
            <Err msg={errors.consent} id="err-consent" />
          </div>
        </div>
      </section>

      <div className="hp" aria-hidden="true">
        <label htmlFor="nickname">Leave this empty</label>
        <input id="nickname" tabIndex={-1} autoComplete="off" value={f.nickname} onChange={e => set('nickname', e.target.value)} />
      </div>

      {state.message ? <div className="alert-wg mb-3" role="alert">{state.message}</div> : null}
      <div className="form-submit">
        <button className="btn btn-wg btn-lg" type="submit" disabled={state.busy}>
          {state.busy ? (<><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Sending</>) : source === 'demo' ? 'Request to subscribe' : 'Join the wish list'}
        </button>
        <span className="small text-grey">No commitment. We use your details only to contact you about WeGaat.</span>
      </div>
    </form>
  );
}
