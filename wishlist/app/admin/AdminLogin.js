'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@/components/Brand';

export default function AdminLogin({ configured }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!password) { setError('Enter the dashboard password.'); return; }
    setBusy(true); setError('');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    if (res && res.ok && body.ok) { router.refresh(); return; }
    setBusy(false);
    setError(body.message || 'Could not sign in. Check your connection.');
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit} noValidate>
        <div className="brand mb-4" style={{ pointerEvents: 'none' }}><BrandMark /><span className="brand-word">We<b>G</b>aat</span></div>
        <h1 className="h4 mb-1">Wish list dashboard</h1>
        <p className="text-grey mb-4">Sign in to see who wants to join WeGaat. The first time, use the setup password (ADMIN_PASSWORD).</p>
        {!configured ? (
          <div className="notice mb-3"><i className="bi bi-info-circle" aria-hidden="true" /><span>Set ADMIN_PASSWORD in the environment variables, then restart or redeploy, to use the dashboard.</span></div>
        ) : null}
        <label className="form-label" htmlFor="password">Password</label>
        <div className="input-group mb-3">
          <input id="password" type={show ? 'text' : 'password'} className="form-control" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" autoFocus disabled={!configured} />
          <button type="button" className="btn btn-line" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'} disabled={!configured}>
            <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
          </button>
        </div>
        {error ? <div className="alert-wg mb-3" role="alert">{error}</div> : null}
        <button className="btn btn-wg w-100" type="submit" disabled={busy || !configured}>{busy ? 'Signing in' : 'Sign in'}</button>
      </form>
    </div>
  );
}
