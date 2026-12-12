// The team's public email address, shown on the site. CONTACT_EMAIL overrides it.
export const DEFAULT_CONTACT_EMAIL = 'info@wegaat.com';
export const contactEmail = () => (process.env.CONTACT_EMAIL || '').trim() || DEFAULT_CONTACT_EMAIL;
