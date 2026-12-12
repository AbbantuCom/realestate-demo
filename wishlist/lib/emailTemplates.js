// Loads and saves the dashboard's emails (shared settings plus the list of templates).
// Server only: it reads the database and the server settings.

import { getSettings } from './mongodb';
import { buildEmailSettings, DEMO_TEMPLATE_ID, MAX_TEMPLATES } from './demoEmail';
import { resendInfo } from './email';
import { contactEmail } from './site';

const DOC_ID = 'emailTemplates';
const LEGACY_ID = 'demoEmail'; // the single demo template the first version stored

// Read when the page loads (a plain process.env.NEXT_PUBLIC_... would be fixed at build time).
export const demoUrlSetting = () => { const key = ['NEXT_PUBLIC', 'DEMO_URL'].join('_'); return (process.env[key] || '').trim(); };

/** Shared values used until the dashboard saves its own: from the server settings. */
export function sharedDefaults() {
  return {
    demoLink: demoUrlSetting(),
    fromName: resendInfo().fromName || 'WeGaat',
    contactEmail: contactEmail().toLowerCase(),
  };
}

/** Returns { shared, templates }, moving an older single demo template over the first time. */
export async function loadEmailSettings() {
  const settings = await getSettings();
  const saved = await settings.findOne({ _id: DOC_ID });
  if (saved) return buildEmailSettings({ saved, defaults: sharedDefaults() });
  const legacy = await settings.findOne({ _id: LEGACY_ID });
  return buildEmailSettings({ legacy: legacy && legacy.template, defaults: sharedDefaults() });
}

/** Saves validated settings. */
export async function saveEmailSettings({ shared, templates }) {
  await (await getSettings()).updateOne({ _id: DOC_ID }, { $set: { shared, templates, updatedAt: new Date() } }, { upsert: true });
}

/**
 * After a send: keeps the shared settings and the template that was used, leaving the
 * other templates as they were saved. Returns the saved settings.
 */
export async function keepUsedTemplate(shared, template) {
  const current = await loadEmailSettings();
  const list = current.templates.slice();
  const at = list.findIndex(t => t.id === template.id);
  if (at >= 0) list[at] = template;
  else if (list.length < MAX_TEMPLATES) list.push(template);
  if (!list.some(t => t.id === DEMO_TEMPLATE_ID)) list.unshift(current.templates[0]);
  const next = { shared, templates: list };
  await saveEmailSettings(next);
  return next;
}
