// Cloudflare Turnstile: the "are you human" check on the admin sign-in.
// The browser gets a one-time token from Cloudflare; this file asks Cloudflare whether
// that token is real before the password is even looked at.
//
// Settings (.env.local, and Vercel > Settings > Environment Variables):
//   NEXT_PUBLIC_TURNSTILE_SITE_KEY  public key, shown in the page
//   TURNSTILE_SECRET                private key, never sent to the browser
//   TURNSTILE_HOSTNAMES             sites allowed to show the check, comma separated
//                                   (local: localhost,127.0.0.1; live: www.wegaat.com)
// When TURNSTILE_SECRET is empty the check is off and sign-in works as before.

export const turnstileOn = () => Boolean((process.env.TURNSTILE_SECRET || '').trim());

/** Returns true only when Cloudflare confirms the token for this action and an allowed site. */
export async function verifyTurnstile(token, { action, ip } = {}) {
  const secret = (process.env.TURNSTILE_SECRET || '').trim();
  const hostnames = new Set((process.env.TURNSTILE_HOSTNAMES || '').split(',').map(h => h.trim()).filter(Boolean));
  if (!secret || typeof token !== 'string' || !token || token.length > 2048 || hostnames.size === 0) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== 'local') body.set('remoteip', ip);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(10_000),
      cache: 'no-store',
    });
    if (!r.ok) return false;
    const result = await r.json();
    return result.success === true && result.action === action && hostnames.has(result.hostname);
  } catch {
    return false;
  }
}
