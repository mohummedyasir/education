import { site, countries, specialties, employmentTypeLabels } from "../data/config.mjs";

/* ---------- helpers ---------- */

export const countryBySlug = Object.fromEntries(countries.map((c) => [c.slug, c]));
export const specialtyBySlug = Object.fromEntries(specialties.map((s) => [s.slug, s]));

export function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function jobSlug(job) {
  const base = `${job.title}-${countryBySlug[job.country]?.short || ""}-${job.city}`;
  return (
    base
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") + `-${job.id}`
  );
}

export function jobUrl(job) {
  return `/jobs/${jobSlug(job)}/`;
}

export function formatSalary(job) {
  if (!job.salaryMin) return null;
  const fmt = (n) => n.toLocaleString("en-US");
  const range = job.salaryMax && job.salaryMax !== job.salaryMin ? `${fmt(job.salaryMin)}–${fmt(job.salaryMax)}` : fmt(job.salaryMin);
  const unit = job.salaryUnit === "MONTH" ? "/mo" : job.salaryUnit === "YEAR" ? "/yr" : "";
  return `${job.salaryCurrency} ${range}${unit}`;
}

export function orgInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/* ---------- SVG assets ---------- */

export const logoSvg = `<svg class="logo" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#4f46e5"/><path d="M20 11l11 5-11 5-11-5 11-5z" fill="#fff"/><path d="M13 18.5V23c0 1.9 3.1 3.4 7 3.4s7-1.5 7-3.4v-4.5" stroke="#fff" stroke-width="2" stroke-linejoin="round" fill="none"/><path d="M31 16v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;

const icons = {
  book: "📚",
  cap: "🎓",
  teddy: "🧸",
  building: "🏛️",
  puzzle: "🧩",
  folder: "🗂️",
};

/* ---------- header & footer ---------- */

function header() {
  return `
  <header class="site-header">
    <div class="container">
      <nav class="nav" aria-label="Primary">
        <a class="brand" href="/"> ${logoSvg} <span>Edu<span class="brand-accent">Enlist</span></span></a>
        <ul class="nav-links">
          <li><a href="/jobs/">Browse Jobs</a></li>
          <li><a href="/#specialties">Categories</a></li>
          <li><a href="/#licensing">Licensing</a></li>
          <li><a href="/employers/">For Schools</a></li>
          <li><a href="/about/">About</a></li>
        </ul>
        <div class="nav-actions">
          <a class="btn btn-outline btn-sm" href="/jobs/">Find Jobs</a>
          <a class="btn btn-primary btn-sm" href="/employers/">Post a Vacancy</a>
        </div>
        <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </nav>
    </div>
  </header>`;
}

function footer() {
  const specialtyLinks = specialties
    .map((s) => `<li><a href="/specialties/${s.slug}/">${esc(s.name)}</a></li>`)
    .join("");
  const locationLinks = countries
    .map((c) => `<li><a href="/locations/${c.slug}/">Jobs in ${esc(c.short)}</a></li>`)
    .join("");
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="footer-brand">${logoSvg} Edu<span style="color:#6366f1">Enlist</span></div>
          <p>${esc(site.description)}</p>
          <p class="powered">Powered by <strong>${esc(site.parent)}</strong></p>
          <p style="margin-top:14px"><a href="mailto:${site.email}">${site.email}</a></p>
        </div>
        <div class="footer-col">
          <h4>Categories</h4>
          <ul>${specialtyLinks}</ul>
        </div>
        <div class="footer-col">
          <h4>Locations</h4>
          <ul>${locationLinks}</ul>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <ul>
            <li><a href="/about/">About Us</a></li>
            <li><a href="/employers/">For Schools</a></li>
            <li><a href="/contact/">Contact</a></li>
            <li><a href="/jobs/">All Jobs</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</span>
        <span>Powered by <strong style="color:#fff">${esc(site.parent)}</strong></span>
      </div>
    </div>
  </footer>`;
}

/* ---------- base layout ---------- */

export function layout({
  title,
  description,
  path = "/",
  ogType = "website",
  jsonLd = [],
  content = "",
  noindex = false,
}) {
  const canonical = site.baseUrl + path;
  const ogImage = site.baseUrl + "/assets/og-image.svg";
  const structured = (Array.isArray(jsonLd) ? jsonLd : [jsonLd])
    .filter(Boolean)
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  ${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
  <meta name="theme-color" content="#4f46e5">
  <meta name="author" content="${esc(site.name)}">

  <!-- Open Graph -->
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:locale" content="en_US">

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="${esc(site.twitterHandle)}">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ogImage}">

  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/favicon.svg">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="${site.baseUrl}">
  <link rel="stylesheet" href="/assets/styles.css">
  ${structured}
</head>
<body>
  ${header()}
  <main id="main">
    ${content}
  </main>
  ${footer()}
  <script src="/assets/main.js" defer></script>
</body>
</html>`;
}

/* ---------- shared components ---------- */

export function jobCard(job) {
  const country = countryBySlug[job.country];
  const specialty = specialtyBySlug[job.specialty];
  const salary = formatSalary(job);
  const search = `${job.title} ${job.organization} ${job.city} ${country?.name} ${country?.short} ${specialty?.name} ${job.summary}`;
  return `
    <article class="card job-card" data-job data-jobid="${job.id}" data-country="${job.country}" data-specialty="${job.specialty}" data-type="${job.employmentType}" data-search="${esc(search)}">
      <div class="job-top">
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div class="job-logo" aria-hidden="true">${esc(orgInitials(job.organization))}</div>
          <div>
            <h3><a href="${jobUrl(job)}">${esc(job.title)}</a></h3>
            <p class="job-org">${esc(job.organization)}</p>
          </div>
        </div>
        ${job.featured ? '<span class="tag featured">★ Featured</span>' : ""}
      </div>
      <div class="job-meta">
        <span class="tag">📍 ${esc(job.city)}, ${esc(country?.short || "")}</span>
        <span class="tag">${esc(employmentTypeLabels[job.employmentType] || "")}</span>
        ${salary ? `<span class="tag salary">${esc(salary)}</span>` : ""}
      </div>
      <p class="job-summary">${esc(job.summary)}</p>
      <div class="job-foot">
        <span class="tag">${icons[specialty?.icon] || "🎓"} ${esc(specialty?.name || "")}</span>
        <a class="btn btn-outline btn-sm" href="${jobUrl(job)}">View &amp; Apply →</a>
      </div>
    </article>`;
}

export { icons };
