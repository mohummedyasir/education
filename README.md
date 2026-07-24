# EduEnlist — Gulf Education Job Board

The Gulf region's dedicated education careers platform. Find and post education jobs
across the **UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain** — classroom teachers,
school leadership, early years, higher education, special education (SEN) and academic
support and administration.

Domain: **[eduenlist.com](https://eduenlist.com)** · A **Business Umbrella** company.

---

## Why this stack

A **zero-dependency static site**, generated from data by a small Node build script.
It's fast, cheap to host, and deploys anywhere in minutes — ideal for a rapid launch —
while being **fully optimized for SEO** (the whole point of a job board).

### SEO built in
- **Google Jobs ready** — every job page emits valid `JobPosting` structured data
  (JSON-LD), so listings can appear in Google's job search experience.
- Per-page `<title>`, meta description, and **canonical** URLs.
- **Open Graph** + **Twitter Card** tags with a branded social image.
- `Organization`, `WebSite` (+ Sitelinks Search Box), `BreadcrumbList`, `FAQPage` and
  `ItemList` structured data.
- Auto-generated **`sitemap.xml`** and **`robots.txt`**.
- SEO landing pages for **every country** and **every category** (great for long-tail
  queries like "teaching jobs in Qatar").
- Semantic, mobile-first, accessible HTML; clean trailing-slash URLs.

---

## Project structure

```
data/
  config.mjs        Site config, countries, categories
  jobs.json         Job listings (edit this to add/remove jobs)
src/
  templates.mjs     Layout, header, footer, job card, SEO <head>
  pages.mjs         Page content + JSON-LD builders
  styles.css        Design system
  main.js           Client-side search/filter + mobile nav
scripts/
  build.mjs         Generates the whole multi-page site into dist/
  serve.mjs         Local preview server
  standalone.mjs    Single-file build (dist-standalone/) for instant previews
dist/               Build output (generated — deploy this)
```

## Develop

```bash
npm run build     # generate dist/
npm run serve     # preview at http://localhost:8080
npm run dev       # build + serve
```

No dependencies to install — it runs on plain Node 18+.

## Add or edit jobs

Edit `data/jobs.json` and run `npm run build`. Each job needs a title, category
(`specialty`), country, city, organization, employment type, dates and (optionally)
salary. Slugs, structured data, sitemap entries and landing-page counts are generated
automatically.

## Deploy

The build output is a plain static folder — host it anywhere.

- **Netlify** — connect the repo; `netlify.toml` sets `build = npm run build`, `publish = dist`.
- **Vercel** — connect the repo; `vercel.json` sets the build command and output dir.
- **Cloudflare Pages** — build command `npm run build`, output `dist`.
- **GitHub Pages** — `.github/workflows/deploy.yml` builds and deploys on push to `main`.

### Point the domain
1. Deploy to your host of choice.
2. Add `eduenlist.com` as a custom domain in the host dashboard.
3. Update DNS (A/CNAME) as instructed by the host. `dist/CNAME` is generated for
   GitHub Pages.

## Before go-live — wire up the forms
The **Apply**, **Post a Vacancy** and **Contact** forms open the visitor's email client
with the details pre-filled (`mailto:`). To capture submissions automatically, connect
them to your email/ATS/CRM (e.g. Netlify Forms, Formspree, or a Business Umbrella
endpoint) before launch. Search `data-mailto` / `Apply for this role`.

---

© Business Umbrella. All rights reserved.
