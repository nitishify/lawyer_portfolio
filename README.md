# Advocate Sunil Kumar Bhushan — Portfolio

A bilingual (English / हिंदी) React + Vite site, animated with Framer Motion (`motion/react`).

## Commands
```
npm install
npm run dev       # http://localhost:5173
npm run build     # production files in dist/
npm run preview   # serve the production build on http://localhost:4173
```
Deploy the `dist/` folder to any static host. The site uses clean URLs (`/hi/`, `/resources/<slug>`), so the host must send every route to `index.html`. These rewrite files are included:
- Netlify / Cloudflare Pages: `public/_redirects`
- Vercel: `vercel.json`
- Apache / cPanel shared hosting: `public/.htaccess`

## Routes
| URL | Page |
| --- | --- |
| `/` and `/hi/` | Home page (English / Hindi) |
| `/resources/<slug>` and `/hi/resources/<slug>` | Article |
| `/resources` | Home page, scrolled to Legal Resources |
| anything else | 404 page |

The chosen language is remembered in `localStorage` (`skb-lang`). A returning Hindi reader who opens an English URL is redirected to the Hindi version.

## Where things live
- `src/config.js`: **domain, contact details, WhatsApp, form endpoint, chamber address, socials (edit this)**
- `src/i18n/en.json`, `src/i18n/hi.json`: **every piece of visible text**, in matching structures. Components never hard-code strings.
- `src/i18n/articles.en.json`, `src/i18n/articles.hi.json`: article text (title, excerpt, body)
- `src/content/articles.json`: article list (slug, category, date, featured)
- `src/content.js`: enrolment year and years of practice
- `src/site.jsx`: language, routing, `t()` translation helper, links, date and reading-time helpers
- `src/seo.js`: per-page title, description, Open Graph, canonical, hreflang and JSON-LD
- `src/pages/`: Home, ArticlePage, NotFound
- `src/components/*.jsx`: one file per section, plus Loader, Disclaimer, Header, LangSwitch, ScrollTop and the navigation curtain (`NavContext.jsx`)
- `src/motion/variants.js`: shared animation variants and timing
- `src/styles/global.css`: the design system, including the Hindi typography rules (`html[lang="hi"]`)
- `public/img/`: web-optimised photographs, share image and favicon

## Colour themes
Four themes are built in: `burgundy` (default), `navy`, `noir` (black & white) and `forest`. `theme` in `src/config.js` sets the default every new visitor sees. Visitors can pick another theme with the swatch button in the header (`src/components/ThemeSwitch.jsx`), or by opening a URL with `?theme=navy` (or `noir`, `forest`, `burgundy`). Their choice is remembered on that device (`localStorage`, key `skb-theme`). The palettes are in `src/styles/global.css` (`html[data-theme="…"]`); the colours shown before the stylesheet loads and the picker swatches are in `src/themes.js`; the theme names are under `theme` in `en.json` / `hi.json`. Gold, fonts and layout are shared by all themes.

## Editing text
Change the string in **both** `en.json` and `hi.json` at the same key. If a Hindi key is missing, the English text shows instead.

## Adding an article
1. Add `{ "slug": "my-article", "category": "awareness", "date": "YYYY-MM-DD" }` to `src/content/articles.json`. The categories are `updates`, `awareness`, `general` and `procedure`.
2. Add the same slug to `articles.en.json` and `articles.hi.json`:
   ```json
   "my-article": {
     "title": "…",
     "excerpt": "…",
     "body": [ { "p": "Paragraph" }, { "h": "Sub-heading" }, { "ul": ["Point", "Point"] } ]
   }
   ```
3. Cite only statutes and judgments you have verified. Reading time, the contents list, related articles and the sitemap are all generated automatically.

## Gallery
Images and captions are listed under `gallery.items` in `en.json` / `hi.json`. Add only photographs that are genuine and cleared for publication.

## Publishing details (`src/config.js`)
Fields left empty are hidden, or shown as "To be published".
- `siteUrl`: the final domain, e.g. `https://www.example.in`. This turns on canonical and hreflang links, absolute Open Graph URLs and `sitemap.xml`. `robots.txt` is generated on every build.
- `phone` / `phoneDisplay`: click-to-call links in the contact section and footer
- `email`: email link, and the form's fallback when there is no `formEndpoint`
- `whatsapp`: digits only (e.g. `919900000000`); shows the WhatsApp button and the form's WhatsApp fallback
- `formEndpoint`: e.g. a Formspree URL, so the form sends directly
- `chamberAddress`: shown in the contact section and the map once confirmed
- `social`: e.g. `{ linkedin: 'https://...' }`

The form sends through `formEndpoint` first. Without one, it opens the visitor's email app (if `email` is set) or WhatsApp (if `whatsapp` is set). With none of these set, it explains that online requests are not yet available.

## Content sources
Every factual claim comes from the public directory profile on myadv.in: 30 years of experience, enrolment 1996, Bar Council of Bihar, Civil & District Court Bhojpur, Civil Law and General Practice, and Hindi and English. Qualifications, enrolment number and bar association remain placeholders until they are confirmed. The articles are general legal information; the advocate should review them before launch.
