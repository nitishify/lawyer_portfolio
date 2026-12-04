/* =====================================================================
   SITE CONFIGURATION — edit this file to publish contact details.
   Anything left as an empty string stays hidden or shows an elegant
   "to be published" placeholder. Nothing here is invented.
   ===================================================================== */
export const SITE = {
  // Final public address of the website, e.g. "https://www.example.in".
  // Needed for canonical links, hreflang, Open Graph URLs and sitemap.xml.
  siteUrl: 'https://skbhushan.netlify.app',

  // Colour theme: 'burgundy', 'navy', 'noir' (black & white) or 'forest'.
  // Preview any theme without changing this by adding ?theme=navy to a URL.
  theme: 'burgundy',

  // Phone in international format for links, e.g. "+919900000000"
  phone: '+919939085112',
  // How the phone number should be displayed, e.g. "+91 99000 00000"
  phoneDisplay: '+91 99390 85112',

  // Public professional email, e.g. "chambers@example.com"
  email: 'sunilbhushan@gmail.com',

  // WhatsApp number, digits only with country code, e.g. "919900000000".
  // Leave empty to hide the WhatsApp button.
  whatsapp: '919939085112',

  // Optional form backend (e.g. a Formspree endpoint). If empty, the form
  // falls back to email (mailto) or WhatsApp, whichever is configured.
  formEndpoint: '',

  // Chamber address shown in the contact section and footer, in each language.
  chamberAddress: {
    en: 'Table No. 26, Civil Court, Arrah, Bhojpur, Bihar',
    hi: 'टेबल संख्या 26, सिविल कोर्ट, आरा, भोजपुर, बिहार'
  },
  // What the map searches for
  mapQuery: 'Civil Court, Arrah, Bhojpur, Bihar',

  // Social / professional profiles, only if supplied, e.g.
  // { linkedin: 'https://linkedin.com/in/...' }
  social: {}
};

/* Chamber address in the given language ('' when not set) */
export const chamberFor = (lang) => {
  const a = SITE.chamberAddress;
  if (!a) return '';
  return typeof a === 'string' ? a : (a[lang] || a.en || '');
};
