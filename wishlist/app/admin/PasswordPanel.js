'use client';
import { useEffect, useRef, useState } from 'react';

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kampala', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function PasswordPanel({ open, onClose, onSaved, setupPassword, changedAt, minPassword }) {
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState({ field: '', message: '' });
  const first = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setF({ current: '', next: '', confirm: '' }); setError({ field: '', message: '' }); setShow(false);
    setTimeout(() => first.current && first.current.focus(), 50);
    const onKey = ev => { if (ev.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  const set = (k, v) => { setF(x => ({ ...x, [k]: v })); if (error.field === k) setError({ field: '', message: '' }); };

  async function submit(e) {
    e.preventDefault();
    if (!f.current) return setError({ field: 'current', message: 'Enter your current password.' });
    if (f.next.length < minPassword) return setError({ field: 'next', message: `Use at least ${minPassword} characters.` });
    if (f.next !== f.confirm) return setError({ field: 'confirm', message: 'The two new passwords do not match.' });
    setBusy(true);
    const res = await fetch('/api/admin/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (res && res.ok && body.ok) { onSaved(); return; }
    setError({ field: body.field || '', message: body.message || 'Could not save. Check your connection and try again.' });
  }

  const field = (k, label, help, auto) => (
    <div className="mb-3">
      <label className="form-label" htmlFor={`pw-${k}`}>{label}</label>
      <input
        ref={k === 'current' ? first : null} id={`pw-${k}`} type={show ? 'text' : 'password'} autoComplete={auto}
        className={`form-control${error.field === k ? ' is-invalid' : ''}`} value={f[k]} onChange={e => set(k, e.target.value)}
        aria-invalid={error.field === k || undefined} aria-describedby={error.field === k ? 'pw-err' : undefined}
      />
      {help ? <div className="small text-grey mt-1">{help}</div> : null}
      {error.field === k ? <div className="field-error" id="pw-err" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" />{error.message}</div> : null}
    </div>
  );

  return (
    <>
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="pwTitle" style={{ width: 'min(460px, 100%)' }}>
        <div className="drawer-head">
          <div>
            <h2 id="pwTitle" className="h4 mb-1">Change password</h2>
            <div className="text-grey small">
              {setupPassword ? 'You are using the setup password from ADMIN_PASSWORD.' : changedAt ? `Last changed ${fmt.format(new Date(changedAt))}.` : ''}
            </div>
          </div>
          <button type="button" className="btn btn-line btn-sm" onClick={onClose} aria-label="Close"><i className="bi bi-x-lg" aria-hidden="true" /></button>
        </div>
        <form className="drawer-body" onSubmit={submit} noValidate id="pwForm">
          {field('current', setupPassword ? 'Current password (the setup password)' : 'Current password', '', 'current-password')}
          {field('next', 'New password', `At least ${minPassword} characters. A short sentence is easy to remember and hard to guess.`, 'new-password')}
          {field('confirm', 'Type the new password again', '', 'new-password')}
          <div className="form-check mb-3">
            <input className="form-check-input" type="checkbox" id="pw-show" checked={show} onChange={e => setShow(e.target.checked)} />
            <label className="form-check-label" htmlFor="pw-show">Show passwords</label>
          </div>
          {error.message && !error.field ? <div className="alert-wg mb-3" role="alert">{error.message}</div> : null}
          <div className="notice"><i className="bi bi-info-circle" aria-hidden="true" /><span>After you save, the setup password stops working and other devices are signed out. If you forget this password, change ADMIN_PASSWORD in your settings and use the new value to sign in again.</span></div>
        </form>
        <div className="drawer-foot">
          <button type="button" className="btn btn-line btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" form="pwForm" className="btn btn-wg btn-sm" disabled={busy}>{busy ? 'Saving' : 'Save new password'}</button>
        </div>
      </aside>
    </>
  );
}
