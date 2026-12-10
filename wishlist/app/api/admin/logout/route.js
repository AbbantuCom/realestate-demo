import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, cookieOptions } from '@/lib/auth';
import { sameOrigin } from '@/lib/request';

export async function POST(req) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, message: 'This request is not allowed.' }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, '', { ...cookieOptions, maxAge: 0 });
  return res;
}
