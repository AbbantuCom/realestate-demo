import { NextResponse } from 'next/server';
import { readJson } from '@/lib/request';
import { isAdmin } from '@/lib/auth';
import { validateEmailSettings } from '@/lib/demoEmail';
import { saveEmailSettings } from '@/lib/emailTemplates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Saves the emails: the shared settings (demo link, sender name, contact email) and every template.
export async function PUT(req) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: 'Please sign in again.' }, { status: 401 });
  const parsed = await readJson(req, { maxBytes: 256 * 1024 });
  if (!parsed.ok) return parsed.response;
  const { data, errors, templateId } = validateEmailSettings(parsed.data || {});
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, message: 'Check the highlighted fields.', errors, templateId }, { status: 400 });
  await saveEmailSettings(data);
  return NextResponse.json({ ok: true, settings: data });
}
