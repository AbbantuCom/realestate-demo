'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DEMO_LIMITS, DEFAULT_IMAGE, MAX_RECIPIENTS, MAX_TEMPLATES, MAILTO_SAFE_LENGTH, DEMO_TEMPLATE_ID, BUTTON_LINKS, BLANK_TEMPLATE,
  parseRecipients, renderDemoEmail, validateEmail, validateEmailSettings, mailtoLink, gmailLink, isSharedKey, starterFor, newTemplateId, usesDemoLink,
} from '@/lib/demoEmail';

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric' });
const fmtFull = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function Field({ id, label, hint, error, optional, children }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{label}{optional ? <span className="text-grey fw-normal"> (optional)</span> : null}</label>
      {children}
      {hint && !error ? <div className="form-text">{hint}</div> : null}
      {error ? <div className="invalid-feedback d-block" id={`err-${id}`}>{error}</div> : null}
    </div>
  );
}

const scrollToId = id => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
const latest = (a, b) => (!a ? b : !b ? a : (new Date(a.at) >= new Date(b.at) ? a : b));

// emails: { shared: { demoLink, fromName, contactEmail }, templates: [...] }, kept by the dashboard so
// unsaved edits survive switching tabs. preselect: { people, templateId, n } from the Wish list or Messages tabs.
export default function DemoEmailPanel({ entries, messages, setEntries, setMessages, emails, setEmails, history: initialHistory, mailer, siteUrl, onToast, preselect }) {
  const router = useRouter();
  const [saved, setSaved] = useState(emails);
  const [curId, setCurId] = useState(DEMO_TEMPLATE_ID);
  const [delAsk, setDelAsk] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState('');
  const [show, setShow] = useState('all');
  const [picked, setPicked] = useState({});
  const [chosenQ, setChosenQ] = useState('');
  const [manual, setManual] = useState('');
  const [previewFor, setPreviewFor] = useState('');
  const [narrow, setNarrow] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [testTo, setTestTo] = useState(emails.shared.contactEmail || '');
  // 'resend': this dashboard sends the designed email through Resend. 'app': Gmail or your email app sends (mailto).
  const [mode, setMode] = useState(mailer.configured ? 'resend' : 'app');
  const [emptyBody, setEmptyBody] = useState(false);
  const [opened, setOpened] = useState({});
  const [history, setHistory] = useState(initialHistory);
  const [allHistory, setAllHistory] = useState(false);

  const cur = emails.templates.find(x => x.id === curId) || emails.templates[0];
  // What the renderer needs: the shared settings and this email together.
  const t = useMemo(() => ({ ...emails.shared, ...cur }), [emails.shared, cur]);
  const starter = starterFor(cur.id);
  const withDemo = usesDemoLink(cur);

  const set = (k, v) => {
    const id = cur.id;
    setEmails(d => (isSharedKey(k) ? { ...d, shared: { ...d.shared, [k]: v } } : { ...d, templates: d.templates.map(x => (x.id === id ? { ...x, [k]: v } : x)) }));
    if (errors[k]) setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };
  const inv = k => (errors[k] ? ' is-invalid' : '');
  const aria = k => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `err-${k}` } : {});

  // Everyone the dashboard knows: wish list sign-ups and people who sent a message.
  const people = useMemo(() => {
    const byEmail = new Map();
    const last = x => (x.lastEmailAt ? { at: x.lastEmailAt, name: x.lastEmailName || 'An email' } : null);
    for (const e of entries) {
      byEmail.set(e.email, { email: e.email, name: e.contactName, company: e.companyName, entryId: e.id, from: 'Wish list', demoSentAt: e.demoSentAt || null, demoOpenedAt: e.demoOpenedAt || null, last: last(e) });
    }
    for (const m of messages) {
      const had = byEmail.get(m.email);
      if (had) { had.messageId = m.id; had.demoSentAt = had.demoSentAt || m.demoSentAt || null; had.demoOpenedAt = had.demoOpenedAt || m.demoOpenedAt || null; had.last = latest(had.last, last(m)); continue; }
      byEmail.set(m.email, { email: m.email, name: m.name, company: m.company || '', messageId: m.id, from: 'Message', demoSentAt: m.demoSentAt || null, demoOpenedAt: m.demoOpenedAt || null, last: last(m) });
    }
    return [...byEmail.values()];
  }, [entries, messages]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return people.filter(p =>
      (show === 'all' || (show === 'unsent' && !p.demoSentAt && !p.demoOpenedAt) || (show === 'none' && !p.last && !p.demoSentAt) || (show === 'wishlist' && p.from === 'Wish list') || (show === 'messages' && p.from === 'Message')) &&
      (!s || [p.name, p.company, p.email].some(v => String(v || '').toLowerCase().includes(s))));
  }, [people, q, show]);

  const typed = useMemo(() => parseRecipients(manual), [manual]);
  const recipients = useMemo(() => {
    const out = Object.values(picked);
    const have = new Set(out.map(r => r.email));
    for (const r of typed.list) if (!have.has(r.email)) { out.push({ ...r, company: '' }); have.add(r.email); }
    return out;
  }, [picked, typed]);

  const sample = recipients.find(r => r.email === previewFor) || recipients[0] || { name: '', company: '' };
  const preview = useMemo(() => renderDemoEmail(t, sample, { siteUrl }), [t, sample, siteUrl]);
  const previewDoc = preview.html.replace('<head>', '<head><base target="_blank">');

  // Takes one person off the chosen list, whether they were ticked or typed in.
  const removeRecipient = email => {
    setPicked(x => { const n = { ...x }; delete n[email]; return n; });
    setManual(m => String(m || '').split(/[\n,;]+/).filter(part => {
      const mm = part.match(/<([^>]+)>/);
      return part.trim() && (mm ? mm[1] : part).trim().toLowerCase() !== email;
    }).map(x => x.trim()).join('\n'));
    if (previewFor === email) setPreviewFor('');
  };
  const chosenShown = useMemo(() => {
    const s = chosenQ.trim().toLowerCase();
    const list = recipients.slice(0, MAX_RECIPIENTS);
    return s ? list.filter(r => [r.name, r.company, r.email].some(v => String(v || '').toLowerCase().includes(s))) : list;
  }, [recipients, chosenQ]);

  const toggle = p => setPicked(x => { const n = { ...x }; if (n[p.email]) delete n[p.email]; else n[p.email] = p; return n; });
  const allShownPicked = shown.length > 0 && shown.every(p => picked[p.email]);
  const toggleShown = () => setPicked(x => {
    const n = { ...x };
    if (allShownPicked) shown.forEach(p => delete n[p.email]); else shown.forEach(p => { n[p.email] = p; });
    return n;
  });

  const dirty = !same(emails, saved);
  useEffect(() => {
    if (!dirty) return;
    const warn = e => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function pickTemplate(id) { setCurId(id); setErrors({}); setConfirm(false); setOutcome(null); setDelAsk(false); }

  // A new email, empty or copied from another. Returns its id.
  function addTemplate(from) {
    if (emails.templates.length >= MAX_TEMPLATES) { onToast(`You can keep up to ${MAX_TEMPLATES} emails. Delete one first.`); return null; }
    const id = newTemplateId();
    const tpl = from ? { ...from, id, name: `${from.name} (copy)`.slice(0, DEMO_LIMITS.name) } : { ...BLANK_TEMPLATE, id };
    setEmails(d => ({ ...d, templates: [...d.templates, tpl] }));
    pickTemplate(id);
    setTimeout(() => { const el = document.getElementById('de-name'); if (el) { el.focus(); el.select(); } }, 60);
    return id;
  }

  function deleteTemplate() {
    if (cur.id === DEMO_TEMPLATE_ID) return;
    const id = cur.id;
    setEmails(d => ({ ...d, templates: d.templates.filter(x => x.id !== id) }));
    pickTemplate(DEMO_TEMPLATE_ID);
    onToast(saved.templates.some(x => x.id === id) ? `"${cur.name}" removed. Press Save to keep this change.` : `"${cur.name}" removed.`);
  }

  // People chosen on the Wish list or Messages tab, with the email to send them.
  useEffect(() => {
    if (!preselect) return;
    if (preselect.templateId === 'new') addTemplate(null);
    else if (emails.templates.some(x => x.id === preselect.templateId)) pickTemplate(preselect.templateId);
    const known = new Map(people.map(p => [p.email, p]));
    const next = {};
    for (const p of preselect.people) next[p.email] = known.get(p.email) || p;
    setPicked(next); setManual(''); setPreviewFor(''); setOutcome(null); setConfirm(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselect]);

  const focusFirst = errs => { const first = document.getElementById(`de-${Object.keys(errs)[0]}`); if (first) first.focus(); };

  function check() {
    const { errors: errs } = validateEmail(emails.shared, cur, { requireContact: mode === 'resend' });
    setErrors(errs);
    if (Object.keys(errs).length) {
      onToast('Check the highlighted fields.');
      focusFirst(errs);
      return false;
    }
    return true;
  }

  async function call(url, method, body) {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res && res.status === 401) { router.refresh(); return null; }
    if (data.errors) { if (data.templateId && data.templateId !== curId) setCurId(data.templateId); setErrors(data.errors); }
    return { res, data };
  }

  async function save() {
    // Work in progress can be saved: only problems that would make an email unreadable stop it.
    const v = validateEmailSettings(emails);
    if (Object.keys(v.errors).length) {
      if (v.templateId && v.templateId !== cur.id) setCurId(v.templateId);
      setErrors(v.errors); onToast('Check the highlighted fields.');
      setTimeout(() => focusFirst(v.errors), 60);
      return;
    }
    setSaving(true);
    const r = await call('/api/admin/demo-email', 'PUT', emails);
    setSaving(false);
    if (!r) return;
    if (!r.res || !r.data.ok) { onToast(r.data.message || 'Could not save. Try again.'); return; }
    setEmails(r.data.settings); setSaved(r.data.settings);
    onToast('Emails saved.');
  }

  async function send(test) {
    if (!check()) return;
    const list = test ? parseRecipients(testTo).list.slice(0, 1) : recipients;
    if (!list.length) { onToast(test ? 'Enter an address for the test.' : 'Choose at least one person.'); return; }
    setBusy(test ? 'test' : 'send'); setConfirm(false); setOutcome(null);
    const r = await call('/api/admin/demo-email/send', 'POST', { shared: emails.shared, template: cur, test, recipients: list });
    setBusy('');
    if (!r) return;
    const { res, data } = r;
    if (!res) { setOutcome({ ok: false, text: 'Could not reach the server. Nothing was sent.' }); return; }
    if (data.settings) {
      // The server kept the shared settings and this email; the others stay as they were saved.
      const kept = data.settings.templates.find(x => x.id === cur.id);
      setSaved(data.settings);
      setEmails(d => ({ shared: data.settings.shared, templates: d.templates.map(x => (kept && x.id === kept.id ? kept : x)) }));
    }
    if (data.records) setHistory(h => [...data.records.slice().reverse(), ...h]);
    if (!res.ok || !data.results) { setOutcome({ ok: false, text: data.message || 'Nothing was sent.' }); return; }
    const failed = data.results.filter(x => !x.ok);
    if (!test) {
      const now = new Date().toISOString();
      const ok = new Set(data.results.filter(x => x.ok).map(x => x.email));
      const mark = x => ({ ...x, lastEmailAt: now, lastEmailName: cur.name, ...(data.usesDemo ? { demoSentAt: now, demoSentCount: (x.demoSentCount || 0) + 1 } : {}) });
      setEntries(list => list.map(e => (ok.has(e.email) ? mark(e) : e)));
      setMessages(list => list.map(m => (ok.has(m.email) ? mark(m) : m)));
      setPicked(x => { const n = { ...x }; ok.forEach(e => delete n[e]); return n; });
      if (failed.length === 0) setManual('');
    }
    setOutcome({
      ok: data.sent > 0 && failed.length === 0,
      text: test
        ? (data.sent ? `Test sent to ${list[0].email}. Check that inbox (and its spam folder).` : `The test was not sent: ${failed[0] ? failed[0].error : data.message}`)
        : `Sent to ${data.sent} ${data.sent === 1 ? 'person' : 'people'}.${failed.length ? ` ${failed.length} not sent.` : ''}${data.skipped ? ` ${data.skipped} skipped because the mailbox stopped accepting.` : ''}`,
      failed,
    });
  }

  // Email-app mode: the links can only be built once the template itself is valid.
  const appErrors = useMemo(() => validateEmail(emails.shared, cur, { requireContact: false }).errors, [emails.shared, cur]);
  const appReady = Object.keys(appErrors).length === 0;

  function markOpened(list, method, subject) {
    const now = new Date().toISOString();
    const addrs = new Set(list.map(r => r.email));
    setOpened(o => { const n = { ...o }; list.forEach(r => { n[r.email] = method; }); return n; });
    if (withDemo) {
      setEntries(xs => xs.map(e => (addrs.has(e.email) ? { ...e, demoOpenedAt: now } : e)));
      setMessages(xs => xs.map(m => (addrs.has(m.email) ? { ...m, demoOpenedAt: now } : m)));
    }
    const link = cur.buttonLink === 'demo' ? (cur.demoUrl || emails.shared.demoLink) : cur.buttonLink === 'custom' ? cur.buttonUrl : cur.buttonLink === 'contact' && emails.shared.contactEmail ? `mailto:${emails.shared.contactEmail}` : '';
    fetch('/api/admin/demo-email/log', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ method, subject, templateId: cur.id, templateName: cur.name, link, usesDemo: withDemo, recipients: list.map(({ email, name, company, entryId, messageId }) => ({ email, name, company, entryId, messageId })) }),
    }).then(r => r.json()).then(d => { if (d && d.records) setHistory(h => [...d.records.slice().reverse(), ...h]); }).catch(() => {});
  }

  // Puts the designed email on the clipboard as formatted content, ready to paste into a new message.
  async function copyDesign(r) {
    const m = renderDemoEmail(t, r, { siteUrl });
    try {
      if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) throw new Error('no rich clipboard');
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([m.html], { type: 'text/html' }), 'text/plain': new Blob([m.text], { type: 'text/plain' }) })]);
    } catch {
      const box = document.createElement('div');
      box.contentEditable = 'true';
      box.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px';
      box.innerHTML = m.html.replace(/^[\s\S]*<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, '');
      document.body.appendChild(box);
      const range = document.createRange(); range.selectNodeContents(box);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      const done = document.execCommand('copy');
      sel.removeAllRanges(); box.remove();
      if (!done) { onToast('Your browser blocked copying. Try Chrome or Edge.'); return; }
    }
    onToast('Designed email copied. Paste it into the message (Ctrl+V, or Cmd+V on a Mac).');
  }

  // Will Resend accept this From address? resend.dev only delivers to the account owner;
  // other domains must be verified in Resend. `domains` is null when the key cannot list them.
  const fromDomain = ((mailer.fromEmail || '').split('@')[1] || '').toLowerCase();
  const domainInfo = !mailer.configured || !fromDomain ? null
    : fromDomain === 'resend.dev' ? { level: 'warn', text: `Demo emails are set to go from Resend's test address. Resend only delivers it to the email address you signed up to Resend with, so clients will not receive it. Verify your own domain in Resend (Resend > Domains), then set ${mailer.fromSetting} to an address on it, for example WeGaat <invite@wegaat.com>.` }
    : Array.isArray(mailer.domains) ? (() => {
      const d = mailer.domains.find(x => x.name === fromDomain);
      if (d && d.status === 'verified') return { level: 'ok', text: `${fromDomain} is verified in Resend, so emails from ${mailer.fromEmail} will be delivered.` };
      return { level: 'warn', text: d ? `${mailer.fromEmail} is on ${fromDomain}, which is in Resend but not verified yet (${d.status.replace(/_/g, ' ')}). Resend will refuse demo emails until it is.` : `${mailer.fromEmail} is on ${fromDomain}, which is not set up in Resend. Add and verify it under Resend > Domains, or set ${mailer.fromSetting} to an address on a verified domain${mailer.domains.some(x => x.status === 'verified') ? ` (${mailer.domains.filter(x => x.status === 'verified').map(x => x.name).join(', ')})` : ''}.` };
    })()
    : null;

  const histShown = allHistory ? history : history.slice(0, 15);

  return (
    <div role="tabpanel" id="panel-demo" aria-labelledby="tab-demo">
      {!mailer.configured ? (
        <div className="notice mb-4" role="note">
          <i className="bi bi-envelope-open" aria-hidden="true" />
          <div>
            <strong>Emails open in Gmail or your email app.</strong> Resend is not connected, so each email opens ready to send from your own account.
            <details className="mt-2">
              <summary>Want this dashboard to send the designed email itself?</summary>
              Add your Resend API key to <code>.env.local</code> (or Vercel &gt; Environment Variables) and restart: <code>RESEND_API_KEY=re_...</code>
            </details>
          </div>
        </div>
      ) : (
        <p className="small text-grey mb-3"><i className="bi bi-plug me-1" aria-hidden="true" />Connected to <strong>Resend</strong>. The dashboard sends the designed email itself, one copy per person.</p>
      )}

      <section className="panel demo-card mb-3" id="de-templates" aria-labelledby="de-tpl-h">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h2 className="demo-h mb-0" id="de-tpl-h">Choose the email</h2>
          {dirty ? (
            <div className="unsaved"><span>Unsaved changes</span><button type="button" className="btn btn-wg btn-sm" onClick={save} disabled={saving}>{saving ? 'Saving' : 'Save'}</button></div>
          ) : <span className="small text-grey"><i className="bi bi-check2 me-1" aria-hidden="true" />All changes saved</span>}
        </div>
        <div className="tpl-chips" role="group" aria-label="Emails">
          {emails.templates.map(x => (
            <button key={x.id} type="button" className={`tpl-chip${x.id === cur.id ? ' active' : ''}`} aria-pressed={x.id === cur.id} onClick={() => pickTemplate(x.id)}>
              {x.id === DEMO_TEMPLATE_ID ? <i className="bi bi-play-btn me-2" aria-hidden="true" /> : null}{x.name || 'Untitled email'}
            </button>
          ))}
          <button type="button" className="tpl-chip add" onClick={() => addTemplate(null)}><i className="bi bi-plus-lg me-2" aria-hidden="true" />New email</button>
        </div>
        <div className="tpl-acts mt-3">
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => addTemplate(cur)}><i className="bi bi-copy me-1" aria-hidden="true" />Duplicate this email</button>
          {cur.id === DEMO_TEMPLATE_ID ? <span className="small text-grey">The demo link email is always kept.</span>
            : delAsk ? (
              <span className="small d-inline-flex gap-2 align-items-center flex-wrap">Delete &quot;{cur.name}&quot;?
                <button type="button" className="btn btn-sm btn-danger-soft" onClick={deleteTemplate}>Delete</button>
                <button type="button" className="btn btn-line btn-sm" onClick={() => setDelAsk(false)}>Keep</button>
              </span>
            ) : <button type="button" className="btn btn-link btn-sm p-0 text-danger-soft" onClick={() => setDelAsk(true)}><i className="bi bi-trash3 me-1" aria-hidden="true" />Delete this email</button>}
        </div>
      </section>

      <div className="demo-jump">
        {recipients.length ? (
          <span className="small"><strong>{recipients.length} {recipients.length === 1 ? 'person' : 'people'} chosen:</strong> {recipients.slice(0, 3).map(r => r.name || r.email).join(', ')}{recipients.length > 3 ? ` and ${recipients.length - 3} more` : ''}. Check the email below, then send it.</span>
        ) : <span className="small text-grey">Choose the email, check it, then choose who gets it.</span>}
        <button type="button" className="btn btn-wg btn-sm" onClick={() => scrollToId('de-send')}>
          <i className="bi bi-send me-2" aria-hidden="true" />{recipients.length ? 'Go to Send' : 'Choose people and send'}
        </button>
      </div>

      <div className="demo-grid">
        <div>
          <section className="panel demo-card">
            <h2 className="demo-h"><span className="num">1</span>Demo link</h2>
            <Field id="de-demoLink" label="Paste the demo link" hint={withDemo ? 'Shared by every email whose button opens the demo. Change it here whenever the demo moves.' : `Shared by every email that opens the demo. "${cur.name}" does not use it.`} error={errors.demoLink}>
              <div className="d-flex gap-2">
                <input id="de-demoLink" className={`form-control${inv('demoLink')}`} type="url" inputMode="url" placeholder="https://demo.wegaat.com" value={t.demoLink} maxLength={DEMO_LIMITS.demoLink} onChange={e => set('demoLink', e.target.value)} {...aria('demoLink')} />
                {t.demoLink && !errors.demoLink ? <a className="btn btn-line btn-sm d-flex align-items-center" href={t.demoLink} target="_blank" rel="noopener noreferrer" title="Open the link to check it">Open</a> : null}
              </div>
            </Field>
          </section>

          <section className="panel demo-card">
            <h2 className="demo-h"><span className="num">2</span>Sender and contact</h2>
            {mode === 'resend' ? (
              <div className="sent-from mb-3">
                <span className="lbl">Sent from</span>
                <strong>{mailer.fromEmail || 'not set'}</strong>
                <span className="small text-grey d-block">Set on the server with <code>{mailer.fromSetting}</code>. Every demo email goes out from this address.</span>
              </div>
            ) : <p className="small text-grey">Gmail or your email app sends from your own account. The sender name and contact email still appear in the email.</p>}
            <div className="row g-3">
              <div className="col-sm-5">
                <Field id="de-fromName" label="Sender name" hint="Shown as who the email is from." error={errors.fromName}>
                  <input id="de-fromName" className={`form-control${inv('fromName')}`} value={t.fromName} maxLength={DEMO_LIMITS.fromName} onChange={e => set('fromName', e.target.value)} placeholder="WeGaat" {...aria('fromName')} />
                </Field>
              </div>
              <div className="col-sm-7">
                <Field id="de-contactEmail" label="Contact email" optional={mode === 'app'} hint="Where people reach you: replies go here, and the email shows it." error={errors.contactEmail}>
                  <input id="de-contactEmail" className={`form-control${inv('contactEmail')}`} type="email" value={t.contactEmail} maxLength={DEMO_LIMITS.contactEmail} onChange={e => set('contactEmail', e.target.value)} placeholder="hello@wegaat.com" {...aria('contactEmail')} />
                </Field>
              </div>
            </div>
            {mode === 'resend' && domainInfo ? (
              <p className={`small mb-0 domain-note ${domainInfo.level}`}><i className={`bi ${domainInfo.level === 'ok' ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-1`} aria-hidden="true" />{domainInfo.text}</p>
            ) : null}
          </section>

          <section className="panel demo-card">
            <h2 className="demo-h"><span className="num">3</span>The email: {cur.name || 'Untitled email'}</h2>
            <p className="small text-grey">Write <code>{'{name}'}</code> for the person&apos;s first name and <code>{'{company}'}</code> for their company. Each person gets their own copy.</p>
            <Field id="de-name" label="Name of this email" hint="Only you see it, in the list of emails." error={errors.name}>
              <input id="de-name" className={`form-control${inv('name')}`} value={cur.name} maxLength={DEMO_LIMITS.name} onChange={e => set('name', e.target.value)} {...aria('name')} />
            </Field>
            <Field id="de-subject" label="Subject" error={errors.subject}>
              <input id="de-subject" className={`form-control${inv('subject')}`} value={t.subject} maxLength={DEMO_LIMITS.subject} onChange={e => set('subject', e.target.value)} {...aria('subject')} />
            </Field>
            <Field id="de-preheader" label="Inbox preview line" optional hint="The grey line shown after the subject in most inboxes." error={errors.preheader}>
              <input id="de-preheader" className={`form-control${inv('preheader')}`} value={t.preheader} maxLength={DEMO_LIMITS.preheader} onChange={e => set('preheader', e.target.value)} {...aria('preheader')} />
            </Field>
            <Field id="de-heading" label="Heading" optional error={errors.heading}>
              <input id="de-heading" className={`form-control${inv('heading')}`} value={t.heading} maxLength={DEMO_LIMITS.heading} onChange={e => set('heading', e.target.value)} {...aria('heading')} />
            </Field>
            <Field id="de-greeting" label="Greeting" optional error={errors.greeting}>
              <input id="de-greeting" className={`form-control${inv('greeting')}`} value={t.greeting} maxLength={DEMO_LIMITS.greeting} onChange={e => set('greeting', e.target.value)} {...aria('greeting')} />
            </Field>
            <Field id="de-message" label="Message" hint="Leave an empty line between paragraphs." error={errors.message}>
              <textarea id="de-message" className={`form-control${inv('message')}`} rows={6} value={t.message} maxLength={DEMO_LIMITS.message} onChange={e => set('message', e.target.value)} {...aria('message')} />
            </Field>
            <Field id="de-highlightsTitle" label="Box title" optional hint="The heading of the box of points, for example What you will see." error={errors.highlightsTitle}>
              <input id="de-highlightsTitle" className={`form-control${inv('highlightsTitle')}`} value={t.highlightsTitle} maxLength={DEMO_LIMITS.highlightsTitle} onChange={e => set('highlightsTitle', e.target.value)} {...aria('highlightsTitle')} />
            </Field>
            <Field id="de-highlights" label="Points in the box" optional hint="One point per line. Leave empty to hide the box." error={errors.highlights}>
              <textarea id="de-highlights" className={`form-control${inv('highlights')}`} rows={3} value={t.highlights} maxLength={DEMO_LIMITS.highlights} onChange={e => set('highlights', e.target.value)} {...aria('highlights')} />
            </Field>
            <div className="row g-3">
              <div className="col-sm-6">
                <Field id="de-buttonLink" label="Button" error={errors.buttonLink}>
                  <select id="de-buttonLink" className="form-select" value={t.buttonLink} onChange={e => set('buttonLink', e.target.value)}>
                    {BUTTON_LINKS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
                  </select>
                </Field>
              </div>
              {t.buttonLink !== 'none' ? (
                <div className="col-sm-6">
                  <Field id="de-buttonLabel" label="Button text" error={errors.buttonLabel}>
                    <input id="de-buttonLabel" className={`form-control${inv('buttonLabel')}`} value={t.buttonLabel} maxLength={DEMO_LIMITS.buttonLabel} onChange={e => set('buttonLabel', e.target.value)} {...aria('buttonLabel')} />
                  </Field>
                </div>
              ) : null}
            </div>
            {t.buttonLink === 'custom' ? (
              <Field id="de-buttonUrl" label="Button link" error={errors.buttonUrl}>
                <input id="de-buttonUrl" className={`form-control${inv('buttonUrl')}`} type="url" inputMode="url" value={t.buttonUrl} maxLength={DEMO_LIMITS.buttonUrl} onChange={e => set('buttonUrl', e.target.value)} placeholder="https://" {...aria('buttonUrl')} />
              </Field>
            ) : null}
            {t.buttonLink === 'demo' ? (
            <Field id="de-demoUrl" label="Demo link for this email" optional hint={emails.shared.demoLink ? `Leave empty to use the shared demo link (${emails.shared.demoLink}).` : 'Leave empty to use the shared demo link at the top.'} error={errors.demoUrl}>
              <div className="d-flex gap-2">
                <input id="de-demoUrl" className={`form-control${inv('demoUrl')}`} type="url" inputMode="url" value={t.demoUrl || ''} maxLength={DEMO_LIMITS.demoUrl} onChange={e => set('demoUrl', e.target.value)} placeholder="https://demo.wegaat.com" {...aria('demoUrl')} />
                {t.demoUrl && !errors.demoUrl ? <a className="btn btn-line btn-sm d-flex align-items-center" href={t.demoUrl} target="_blank" rel="noopener noreferrer" title="Open the link to check it">Open</a> : null}
              </div>
            </Field>
            ) : null}
            <Field id="de-imageUrl" label="Banner image link" optional hint="Leave empty for an email without a photo." error={errors.imageUrl}>
              <div className="d-flex gap-2">
                <input id="de-imageUrl" className={`form-control${inv('imageUrl')}`} type="url" value={t.imageUrl} maxLength={DEMO_LIMITS.imageUrl} onChange={e => set('imageUrl', e.target.value)} placeholder="https://" {...aria('imageUrl')} />
                {t.imageUrl !== DEFAULT_IMAGE ? <button type="button" className="btn btn-line btn-sm text-nowrap" onClick={() => set('imageUrl', DEFAULT_IMAGE)} title="Use the demo's hero photo">Use the demo photo</button> : null}
              </div>
            </Field>
            <Field id="de-signOff" label="Sign-off" optional error={errors.signOff}>
              <textarea id="de-signOff" className={`form-control${inv('signOff')}`} rows={2} value={t.signOff} maxLength={DEMO_LIMITS.signOff} onChange={e => set('signOff', e.target.value)} {...aria('signOff')} />
            </Field>
            <div className="form-check mb-3">
              <input className="form-check-input" type="checkbox" id="de-wl" checked={t.showWishlistLink} onChange={e => set('showWishlistLink', e.target.checked)} disabled={!siteUrl} />
              <label className="form-check-label" htmlFor="de-wl">Add a &quot;Join the wish list&quot; link{siteUrl ? '' : ' (needs SITE_URL)'}</label>
            </div>
            <div className="d-flex gap-2 flex-wrap align-items-center">
              <button type="button" className="btn btn-wg" onClick={save} disabled={saving || !dirty}>{saving ? 'Saving' : dirty ? 'Save changes' : 'All changes saved'}</button>
              {starter ? <button type="button" className="btn btn-line" onClick={() => { const id = cur.id; setEmails(d => ({ ...d, templates: d.templates.map(x => (x.id === id ? { ...starter } : x)) })); setErrors({}); }}>Restore the original wording</button> : null}
            </div>
          </section>
        </div>

        <aside className="demo-preview">
          <div className="panel demo-card">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <h2 className="demo-h mb-0">Preview</h2>
              <div className="seg" role="group" aria-label="Preview width">
                <button type="button" className={narrow ? '' : 'active'} aria-pressed={!narrow} onClick={() => setNarrow(false)}><i className="bi bi-display" aria-hidden="true" /> Desktop</button>
                <button type="button" className={narrow ? 'active' : ''} aria-pressed={narrow} onClick={() => setNarrow(true)}><i className="bi bi-phone" aria-hidden="true" /> Phone</button>
              </div>
            </div>
            <div className="preview-meta">
              <div><span>From</span>{mode === 'app' ? <em className="text-grey">Your email app&apos;s account</em> : `${t.fromName || mailer.fromName || 'WeGaat'} <${mailer.fromEmail || '...'}>`}</div>
              <div><span>To</span>
                {recipients.length > 1 ? (
                  <select className="form-select form-select-sm d-inline-block w-auto" aria-label="Preview the email for" value={sample.email || ''} onChange={e => setPreviewFor(e.target.value)}>
                    {recipients.map(r => <option key={r.email} value={r.email}>{r.name ? `${r.name} <${r.email}>` : r.email}</option>)}
                  </select>
                ) : sample.email ? (sample.name ? `${sample.name} <${sample.email}>` : sample.email) : <em className="text-grey">Choose people below</em>}
              </div>
              <div><span>Subject</span><strong>{preview.subject}</strong></div>
            </div>
            <div className={`preview-frame${narrow ? ' narrow' : ''}`}>
              <iframe title="Email preview" srcDoc={previewDoc} sandbox="allow-popups allow-popups-to-escape-sandbox" />
            </div>
          </div>
        </aside>
      </div>

      <section className="panel demo-card mt-4" id="de-send">
        <h2 className="demo-h"><span className="num">4</span>Choose people and send</h2>
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="toolbar p-0 mb-2">
              <div className="search">
                <i className="bi bi-search" aria-hidden="true" />
                <label className="visually-hidden" htmlFor="de-q">Search people</label>
                <input id="de-q" className="form-control" type="search" placeholder="Search name, company or email" value={q} onChange={e => setQ(e.target.value)} />
              </div>
              <label className="visually-hidden" htmlFor="de-show">Show</label>
              <select id="de-show" className="form-select" value={show} onChange={e => setShow(e.target.value)}>
                <option value="all">Everyone ({people.length})</option>
                <option value="unsent">Not sent the demo yet</option>
                <option value="none">Not sent any email yet</option>
                <option value="wishlist">Wish list</option>
                <option value="messages">Messages</option>
              </select>
            </div>
            <div className="people-list" role="group" aria-label="People">
              {shown.length ? (
                <>
                  <label className="person all">
                    <input type="checkbox" className="form-check-input" checked={allShownPicked} onChange={toggleShown} />
                    <span>Select all {shown.length} shown</span>
                  </label>
                  {shown.map(p => (
                    <label key={p.email} className={`person${picked[p.email] ? ' on' : ''}`}>
                      <input type="checkbox" className="form-check-input" checked={Boolean(picked[p.email])} onChange={() => toggle(p)} />
                      <span className="who"><strong>{p.name}</strong>{p.company ? <span className="text-grey">, {p.company}</span> : null}<span className="em">{p.email}</span></span>
                      <span className="tags">
                        <span className="src">{p.from}</span>
                        {p.demoSentAt ? <span className="sent" title={fmtFull.format(new Date(p.demoSentAt))}>Demo sent {fmt.format(new Date(p.demoSentAt))}</span> : p.demoOpenedAt ? <span className="sent opened" title={`Opened in your email app ${fmtFull.format(new Date(p.demoOpenedAt))}. The dashboard cannot see whether it was sent.`}>Opened in email app {fmt.format(new Date(p.demoOpenedAt))}</span> : null}
                        {p.last && p.last.at !== p.demoSentAt ? <span className="sent other" title={`Last email: ${p.last.name}, ${fmtFull.format(new Date(p.last.at))}`}>{p.last.name} {fmt.format(new Date(p.last.at))}</span> : null}
                      </span>
                    </label>
                  ))}
                </>
              ) : (
                <div className="empty py-4"><i className="bi bi-people" aria-hidden="true" />{people.length ? 'Nobody matches.' : 'Nobody has joined or written yet. Type addresses on the right.'}</div>
              )}
            </div>
          </div>
          <div className="col-lg-5">
            <label className="form-label" htmlFor="de-manual">Or type email addresses</label>
            <textarea id="de-manual" className={`form-control${typed.invalid.length ? ' is-invalid' : ''}`} rows={5} value={manual} onChange={e => setManual(e.target.value)} placeholder={'jane@company.com\nJohn Okello <john@builders.ug>'} />
            {typed.invalid.length ? <div className="invalid-feedback d-block">Not valid: {typed.invalid.slice(0, 3).join(', ')}{typed.invalid.length > 3 ? ` and ${typed.invalid.length - 3} more` : ''}</div> : <div className="form-text">One per line, or separated by commas.</div>}

            <div className="send-box mt-3">
              <div className="d-flex justify-content-between align-items-baseline mb-2">
                <strong>{recipients.length} {recipients.length === 1 ? 'person' : 'people'} chosen</strong>
                {recipients.length ? <button type="button" className="btn btn-link btn-sm p-0" onClick={() => { setPicked({}); setManual(''); }}>Clear</button> : null}
              </div>
              <div className="sending-what mb-2">
                <span className="small text-grey">Email</span>
                <strong>{cur.name || 'Untitled email'}</strong>
                <button type="button" className="btn btn-link btn-sm p-0 ms-auto" onClick={() => scrollToId('de-templates')}>Change</button>
              </div>
              {recipients.length > MAX_RECIPIENTS ? <p className="small text-danger mb-2">Send to at most {MAX_RECIPIENTS} at a time. Remove {recipients.length - MAX_RECIPIENTS}.</p> : null}
              <div className="seg w-100 mb-3" role="group" aria-label="How to send">
                <button type="button" className={mode === 'resend' ? 'active' : ''} aria-pressed={mode === 'resend'} disabled={!mailer.configured} title={mailer.configured ? 'Sends through Resend' : 'Needs RESEND_API_KEY'} onClick={() => { setMode('resend'); setConfirm(false); }}><i className="bi bi-send" aria-hidden="true" /> From this dashboard</button>
                <button type="button" className={mode === 'app' ? 'active' : ''} aria-pressed={mode === 'app'} onClick={() => { setMode('app'); setConfirm(false); }}><i className="bi bi-envelope" aria-hidden="true" /> From my email app</button>
              </div>
              {mode === 'app' ? (
                <div className="app-send">
                  {!recipients.length ? (
                    <>
                      <button type="button" className="btn btn-wg w-100" disabled><i className="bi bi-send me-2" aria-hidden="true" />Send this email</button>
                      <p className="small text-grey mt-2 mb-0">First tick the people to send to (on the left), or type their email addresses above. A Send button then appears for each person.</p>
                    </>
                  ) : !appReady ? (
                    <p className="small text-danger mb-0">Finish the email first: {Object.values(appErrors)[0]}</p>
                  ) : (
                    <>
                      <ol className="how-send">
                        <li>Click <strong>Send with Gmail</strong> (or <strong>Send with email app</strong> if you use Outlook or Apple Mail).</li>
                        <li>A new email opens, already filled in for that person.</li>
                        <li>Press <strong>Send</strong> in that email. That is when it goes.</li>
                      </ol>
                      <div className="form-check mb-2">
                        <input className="form-check-input" type="checkbox" id="de-empty" checked={emptyBody} onChange={e => setEmptyBody(e.target.checked)} />
                        <label className="form-check-label small" htmlFor="de-empty">Leave the message empty, I will paste the designed email</label>
                      </div>
                      {recipients.length > 1 ? (
                        <div className="search mb-2">
                          <i className="bi bi-search" aria-hidden="true" />
                          <label className="visually-hidden" htmlFor="de-chosen-q">Search the people chosen</label>
                          <input id="de-chosen-q" className="form-control" type="search" placeholder="Search the people chosen" value={chosenQ} onChange={e => setChosenQ(e.target.value)} />
                        </div>
                      ) : null}
                      {!chosenShown.length ? <p className="small text-grey mb-2">Nobody chosen matches &quot;{chosenQ}&quot;.</p> : null}
                      <ul className="app-list">
                        {chosenShown.map(r => {
                          const m = renderDemoEmail(t, r, { siteUrl });
                          const parts = { to: [r.email], subject: m.subject, body: emptyBody ? '' : m.text };
                          const mt = mailtoLink(parts);
                          return (
                            <li key={r.email}>
                              <div className="who">
                                <strong>{r.name || r.email}</strong>{r.name ? <span className="em">{r.email}</span> : null}
                                {opened[r.email] ? <span className="sent mt-1">Opened in {opened[r.email] === 'gmail' ? 'Gmail' : 'email app'}: press Send there</span> : null}
                              </div>
                              <div className="acts">
                                <a className="btn btn-wg btn-sm" href={gmailLink(parts)} target="_blank" rel="noopener noreferrer" onClick={() => markOpened([r], 'gmail', m.subject)} aria-label={`Send to ${r.email} with Gmail`}><i className="bi bi-send me-1" aria-hidden="true" />Send with Gmail</a>
                                <a className="btn btn-line btn-sm" href={mt} onClick={() => markOpened([r], 'app', m.subject)} aria-label={`Send to ${r.email} with your email app`}><i className="bi bi-envelope me-1" aria-hidden="true" />Send with email app</a>
                                <button type="button" className="btn btn-line btn-sm" onClick={() => copyDesign(r)} aria-label={`Copy the designed email for ${r.email}`}><i className="bi bi-clipboard me-1" aria-hidden="true" />Copy design</button>
                                <button type="button" className="btn btn-line btn-sm text-danger" onClick={() => removeRecipient(r.email)} aria-label={`Remove ${r.email} from the people chosen`} title="Take this person off the list"><i className="bi bi-trash me-1" aria-hidden="true" />Remove</button>
                              </div>
                              {mt.length > MAILTO_SAFE_LENGTH ? <div className="small text-grey w-100">This message is long, so some email apps may cut it short. Gmail, or Copy design, avoids that.</div> : null}
                            </li>
                          );
                        })}
                      </ul>
                      {recipients.length > 1 ? (() => {
                        const list = recipients.slice(0, MAX_RECIPIENTS);
                        const m = renderDemoEmail(t, { name: '', company: '' }, { siteUrl });
                        const parts = { bcc: list.map(r => r.email), subject: m.subject, body: emptyBody ? '' : m.text };
                        return (
                          <div className="bcc-row">
                            <div className="small mb-2"><strong>Or one email to all {list.length}</strong> (BCC, so nobody sees the others; the greeting says &quot;Hello there&quot;)</div>
                            <div className="acts">
                              <a className="btn btn-line btn-sm" href={gmailLink(parts)} target="_blank" rel="noopener noreferrer" onClick={() => markOpened(list, 'gmail', m.subject)}>Send with Gmail</a>
                              <a className="btn btn-line btn-sm" href={mailtoLink(parts)} onClick={() => markOpened(list, 'app', m.subject)}>Send with email app</a>
                              <button type="button" className="btn btn-line btn-sm" onClick={() => copyDesign({ name: '', company: '' })}>Copy design</button>
                            </div>
                          </div>
                        );
                      })() : null}
                      <p className="small text-grey mt-3 mb-0">The email goes from your own Gmail or email account. It is filled in as plain text. For the designed version with the photo, tick &quot;Leave the message empty&quot;, click Copy design, then paste it into the new email before you press Send.</p>
                    </>
                  )}
                </div>
              ) : (<>
              {domainInfo && domainInfo.level === 'warn' ? <p className="small domain-note warn mb-2"><i className="bi bi-exclamation-triangle me-1" aria-hidden="true" />{fromDomain === 'resend.dev' ? 'Sending from Resend\'s test address: only your own Resend sign-up address will receive it. See section 2.' : `${fromDomain} is not verified in Resend, so sending will fail. See section 2.`}</p> : null}
              {confirm ? (
                <div className="confirm-send">
                  <p className="mb-2">Send &quot;{cur.name}&quot; to {recipients.length} {recipients.length === 1 ? 'person' : 'people'} from {mailer.fromEmail}? Replies go to {t.contactEmail}.</p>
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-wg btn-sm" onClick={() => send(false)}>Yes, send now</button>
                    <button type="button" className="btn btn-line btn-sm" onClick={() => setConfirm(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button type="button" className="btn btn-wg w-100" disabled={!mailer.configured || busy !== '' || !recipients.length || recipients.length > MAX_RECIPIENTS || typed.invalid.length > 0} onClick={() => check() && setConfirm(true)}>
                  <i className="bi bi-send me-2" aria-hidden="true" />{busy === 'send' ? 'Sending, please wait' : recipients.length ? `Send to ${recipients.length} ${recipients.length === 1 ? 'person' : 'people'}` : 'Send this email'}
                </button>
              )}
              <div className="test-row mt-3">
                <label className="form-label small mb-1" htmlFor="de-test">Send yourself a test first</label>
                <div className="d-flex gap-2">
                  <input id="de-test" className="form-control form-control-sm" type="email" value={testTo} onChange={e => setTestTo(e.target.value)} placeholder="you@company.com" />
                  <button type="button" className="btn btn-line btn-sm text-nowrap" disabled={!mailer.configured || busy !== ''} onClick={() => send(true)}>{busy === 'test' ? 'Sending' : 'Send test'}</button>
                </div>
              </div>
              </>)}
            </div>
            {outcome ? (
              <div className={`${outcome.ok ? 'notice ok' : 'alert-wg'} mt-3`} role="status">
                <div>
                  {outcome.text}
                  {outcome.failed && outcome.failed.length ? <ul className="mb-0 mt-1 small">{outcome.failed.map(f => <li key={f.email}>{f.email}: {f.error}</li>)}</ul> : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="panel mt-4">
        <div className="d-flex justify-content-between align-items-center p-3 pb-0"><h2 className="demo-h mb-0">Sent emails</h2><span className="small text-grey">{history.length} in total</span></div>
        {history.length ? (
          <div className="table-scroll">
            <table className="wl-table">
              <thead><tr><th>When</th><th>To</th><th>Email</th><th>Subject</th><th>Result</th></tr></thead>
              <tbody>
                {histShown.map(h => (
                  <tr key={h.id}>
                    <td className="text-nowrap">{fmtFull.format(new Date(h.createdAt))}</td>
                    <td>{h.name ? <div>{h.name}{h.company ? <span className="sub">, {h.company}</span> : null}</div> : null}<div className="sub">{h.email}</div></td>
                    <td>{h.templateName || 'Demo link email'}</td>
                    <td>{h.subject}{h.link || h.demoLink ? <div className="sub text-break" style={{ maxWidth: 260 }}>{(h.link || h.demoLink).replace(/^mailto:/, 'Writes to ')}</div> : null}</td>
                    <td>{h.status === 'sent' ? <span className={`res-pill ${h.test ? 'test' : 'ok'}`}>{h.test ? 'Test sent' : 'Sent'}</span> : h.status === 'opened' ? <span className="res-pill opened" title="Opened ready to send. The dashboard cannot see whether it was sent.">Opened in {h.method === 'gmail' ? 'Gmail' : 'email app'}</span> : <span className="res-pill bad" title={h.error || ''}>Not sent</span>}{h.status !== 'sent' && h.error ? <div className="sub">{h.error}</div> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="empty"><i className="bi bi-send" aria-hidden="true" />No emails sent yet.</div>}
        {history.length > 15 ? <div className="p-3 pt-0"><button type="button" className="btn btn-line btn-sm" onClick={() => setAllHistory(v => !v)}>{allHistory ? 'Show fewer' : `Show all ${history.length}`}</button></div> : null}
      </section>
    </div>
  );
}
