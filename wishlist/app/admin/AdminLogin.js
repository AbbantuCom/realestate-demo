'use client';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@/components/Brand';
import PasswordInput from '@/components/PasswordInput';

export default function AdminLogin({ configured, siteKey = '' }) {
  // Cloudflare Turnstile: the human check. Each token works once, so the widget resets after every try.
  const boxRef = useRef(null);
  const widgetRef = useRef(null);
  const [token, setToken] = useState('');
  const [scriptReady, setScriptReady] = useState(false);
  useEffect(() => {
    if (!siteKey || !configured || !boxRef.current || widgetRef.current !== null) return;
    if (!scriptReady && !window.turnstile) return;
    widgetRef.current = window.turnstile.render(boxRef.current, {
      sitekey: siteKey,
      action: 'admin-login',
      callback: t => setToken(t),
      'expired-callback': () => setToken(''),
      'error-callback': () => setToken(''),
    });
    return () => { if (widgetRef.current !== null && window.turnstile) window.turnstile.remove(widgetRef.current); widgetRef.current = null; };
  }, [siteKey, configured, scriptReady]);
  const resetCheck = () => { setToken(''); if (widgetRef.current !== null && window.turnstile) window.turnstile.reset(widgetRef.current); };

  const router = useRouter();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!password) { setError('Enter the dashboard password.'); return; }
    if (siteKey && !token) { setError('Wait for the security check to finish, then sign in.'); return; }
    setBusy(true); setError('');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password, turnstileToken: token }) }).catch(() => null);
    const body = res ? await res.json().catch(() => ({})) : {};
    if (res && res.ok && body.ok) { router.refresh(); return; }
    setBusy(false);
    resetCheck();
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
        <div className="mb-3">
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} disabled={!configured} autoFocus />
        </div>
        {siteKey && configured ? (
          <>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
            <div ref={boxRef} className="mb-3" style={{ minHeight: 65 }} />
          </>
        ) : null}
        {error ? <div className="alert-wg mb-3" role="alert">{error}</div> : null}
        <button className="btn btn-wg w-100" type="submit" disabled={busy || !configured || (Boolean(siteKey) && !token)}>{busy ? 'Signing in' : 'Sign in'}</button>
      </form>
    </div>
  );
}
