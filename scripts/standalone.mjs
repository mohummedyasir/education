// Generate a single self-contained index.html (inline CSS + JS, embedded data)
// for an instant live preview deploy. The full multi-page SEO site is built by build.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site, countries, specialties, employmentTypeLabels } from "../data/config.mjs";
import { esc, jobCard, formatSalary, orgInitials, countryBySlug, specialtyBySlug, icons } from "../src/templates.mjs";
import {
  homeContent,
  jobsListContent,
  employersContent,
  aboutContent,
  contactContent,
  organizationLd,
  websiteLd,
  faqLd,
  jobPostingLd,
  itemListLd,
} from "../src/pages.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist-standalone");

const jobs = JSON.parse(fs.readFileSync(path.join(root, "data/jobs.json"), "utf8"));
jobs.sort((a, b) => new Date(b.datePosted) - new Date(a.datePosted));

const css = fs.readFileSync(path.join(root, "src/styles.css"), "utf8");
const mainJs = fs.readFileSync(path.join(root, "src/main.js"), "utf8");

// Build inner sections
let home = homeContent(jobs);
let jobsSection = jobsListContent(jobs);
let employers = employersContent();
let about = aboutContent();
let contact = contactContent();

// Wrap the extra sections with anchors so nav can reach them on one page
const inner = `
${home}
<div id="jobs">${jobsSection}</div>
<div id="employers">${employers}</div>
<div id="about">${about}</div>
<div id="contact">${contact}</div>
`;

// Structured data: org, website, faq + ItemList (per-job JobPosting lives on each job's own page)
const ld = [organizationLd(), websiteLd(), faqLd(), itemListLd(jobs, "Education jobs in the Gulf")];
const ldScripts = ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");

// Extra JS: make each job card expand to show full details (single-page mode)
const jobData = {};
jobs.forEach((j) => (jobData[j.id] = j));
const spaJs = `
(function(){
  // Rewrite job "View & Apply" links to expand details inline
  document.querySelectorAll('[data-job]').forEach(function(card){
    var link = card.querySelector('a.btn');
    var title = card.querySelector('h3 a');
    var open = function(e){
      e.preventDefault();
      var existing = card.querySelector('.job-expand');
      if(existing){ existing.remove(); return; }
      var id = card.getAttribute('data-jobid');
      var j = window.__JOBS__[id];
      if(!j) return;
      var wrap = document.createElement('div');
      wrap.className = 'job-expand';
      wrap.style.cssText = 'margin-top:14px;padding-top:14px;border-top:1px solid var(--ink-100)';
      var apply = 'mailto:${site.email}?subject=' + encodeURIComponent('Application: ' + j.title + ' (' + j.id + ')') + '&body=' + encodeURIComponent('Hi EduEnlist team,\\n\\nI would like to apply for ' + j.title + ' at ' + j.organization + ' (' + j.city + ').\\nReference: ' + j.id + '\\n\\nName:\\nCurrent role:\\nYears of experience:\\nLicence/eligibility:\\n\\nThank you,');
      wrap.innerHTML = '<h4 style="margin:0 0 6px">Responsibilities</h4><ul style="margin:0 0 12px;padding-left:18px">' +
        j.responsibilities.map(function(r){return '<li>'+r+'</li>';}).join('') +
        '</ul><h4 style="margin:0 0 6px">Requirements</h4><ul style="margin:0 0 12px;padding-left:18px">' +
        j.requirements.map(function(r){return '<li>'+r+'</li>';}).join('') +
        '</ul>' + (j.benefits ? '<p style="margin:0 0 12px"><strong>Benefits:</strong> '+j.benefits+'</p>' : '') +
        '<a class="btn btn-primary btn-sm" href="'+apply+'">Apply by email →</a>';
      card.appendChild(wrap);
    };
    if(link){ link.textContent='View details ↓'; link.addEventListener('click', open); }
    if(title){ title.addEventListener('click', open); }
  });
})();
`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.name)} — The Gulf's #1 Education Jobs Platform | UAE, Saudi, Qatar, Kuwait, Oman, Bahrain</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="#4f46e5">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(site.name)} — The Gulf's #1 Education Jobs Platform">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%234f46e5'/%3E%3Cpath d='M20 11l11 5-11 5-11-5 11-5z' fill='%23fff'/%3E%3C/svg%3E">
${ldScripts}
<style>${css}</style>
</head>
<body>
<header class="site-header"><div class="container"><nav class="nav" aria-label="Primary">
<a class="brand" href="#top"><svg class="logo" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#4f46e5"/><path d="M20 11l11 5-11 5-11-5 11-5z" fill="#fff"/><path d="M13 18.5V23c0 1.9 3.1 3.4 7 3.4s7-1.5 7-3.4v-4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M31 16v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg> <span>Edu<span class="brand-accent">Enlist</span></span></a>
<ul class="nav-links">
<li><a href="#jobs">Browse Jobs</a></li>
<li><a href="#specialties">Categories</a></li>
<li><a href="#locations">Locations</a></li>
<li><a href="#employers">For Schools</a></li>
<li><a href="#about">About</a></li>
</ul>
<div class="nav-actions"><a class="btn btn-outline btn-sm" href="#jobs">Find Jobs</a><a class="btn btn-primary btn-sm" href="#employers">Post a Vacancy</a></div>
<button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button>
</nav></div></header>
<a id="top"></a>
<main>${inner}</main>
<footer class="site-footer"><div class="container">
<div class="footer-grid">
<div class="footer-col"><div class="footer-brand"><svg class="logo" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" rx="10" fill="#4f46e5"/><path d="M20 11l11 5-11 5-11-5 11-5z" fill="#fff"/><path d="M13 18.5V23c0 1.9 3.1 3.4 7 3.4s7-1.5 7-3.4v-4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg> Edu<span style="color:#6366f1">Enlist</span></div><p>${esc(site.description)}</p><p class="powered">Powered by <strong>${esc(site.parent)}</strong></p><p style="margin-top:14px"><a href="mailto:${site.email}">${site.email}</a></p></div>
<div class="footer-col"><h4>Categories</h4><ul>${specialties.map((s) => `<li><a href="#specialties">${esc(s.name)}</a></li>`).join("")}</ul></div>
<div class="footer-col"><h4>Locations</h4><ul>${countries.map((c) => `<li><a href="#locations">Jobs in ${esc(c.short)}</a></li>`).join("")}</ul></div>
<div class="footer-col"><h4>Company</h4><ul><li><a href="#about">About Us</a></li><li><a href="#employers">For Schools</a></li><li><a href="#contact">Contact</a></li><li><a href="#jobs">All Jobs</a></li></ul></div>
</div>
<div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</span><span>Powered by <strong style="color:#fff">${esc(site.parent)}</strong></span></div>
</div></footer>
<script>window.__JOBS__=${JSON.stringify(jobData)};</script>
<script>${mainJs}</script>
<script>${spaJs}</script>
</body>
</html>`;

// Post-process: rewrite multi-page nav links to single-page anchors
let finalHtml = html
  .replace(/href="\/jobs\/[^"]*"/g, 'href="#jobs"')
  .replace(/href="\/specialties\/[^"]*"/g, 'href="#specialties"')
  .replace(/href="\/locations\/[^"]*"/g, 'href="#locations"')
  .replace(/href="\/employers\/"/g, 'href="#employers"')
  .replace(/href="\/about\/"/g, 'href="#about"')
  .replace(/href="\/contact\/[^"]*"/g, 'href="#contact"')
  .replace(/action="\/jobs\/"/g, 'action="#jobs"');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), finalHtml);
console.log(`✓ Standalone page: ${(finalHtml.length / 1024).toFixed(0)}KB → dist-standalone/index.html`);

// Artifact-ready variant: body content only (no <!DOCTYPE>/<html>/<head>/<body>),
// styles kept as an inline <style> block (allowed in artifact body).
const styleBlock = finalHtml.match(/<style>[\s\S]*?<\/style>/)[0];
const bodyInner = finalHtml.match(/<body>([\s\S]*?)<\/body>/)[1];
const artifact = `${styleBlock}\n${bodyInner}`;
fs.writeFileSync(path.join(out, "artifact.html"), artifact);
console.log(`✓ Artifact page:   ${(artifact.length / 1024).toFixed(0)}KB → dist-standalone/artifact.html`);

/* -------- Lean landing variant (marketing homepage only, self-contained) -------- */
const applyMailto = `mailto:${site.email}?subject=${encodeURIComponent("Job application via EduEnlist")}`;
const postMailto = `mailto:${site.email}?subject=${encodeURIComponent("Post a vacancy on EduEnlist")}`;
let landingBody = `<main>${home}</main>`;
landingBody = landingBody
  .replace(/href="\/jobs\/[^"]*"/g, `href="${applyMailto}"`)
  .replace(/action="\/jobs\/"/g, `action="#featured"`)
  .replace(/href="\/specialties\/[^"]*"/g, 'href="#specialties"')
  .replace(/href="\/locations\/[^"]*"/g, 'href="#locations"')
  .replace(/href="\/employers\/"/g, `href="${postMailto}"`)
  .replace(/href="\/(about|contact)\/[^"]*"/g, `href="mailto:${site.email}"`);
const ldMini = [organizationLd(), websiteLd(), faqLd()]
  .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");
const landing = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EduEnlist — The Gulf's #1 Education Jobs Platform | UAE, Saudi, Qatar, Kuwait, Oman, Bahrain</title>
<meta name="description" content="${esc(site.description)}">
<meta name="theme-color" content="#4f46e5">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:title" content="EduEnlist — The Gulf's #1 Education Jobs Platform">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:site_name" content="EduEnlist">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='10' fill='%234f46e5'/%3E%3Cpath d='M20 11l11 5-11 5-11-5 11-5z' fill='%23fff'/%3E%3C/svg%3E">
${ldMini}
${styleBlock}
</head>
<body>
<header class="site-header"><div class="container"><nav class="nav" aria-label="Primary">
<a class="brand" href="#top"><svg class="logo" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#4f46e5"/><path d="M20 11l11 5-11 5-11-5 11-5z" fill="#fff"/><path d="M13 18.5V23c0 1.9 3.1 3.4 7 3.4s7-1.5 7-3.4v-4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M31 16v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg> <span>Edu<span class="brand-accent">Enlist</span></span></a>
<ul class="nav-links"><li><a href="#featured">Browse Jobs</a></li><li><a href="#specialties">Categories</a></li><li><a href="#licensing">Licensing</a></li><li><a href="${postMailto}">For Schools</a></li></ul>
<div class="nav-actions"><a class="btn btn-outline btn-sm" href="#featured">Find Jobs</a><a class="btn btn-primary btn-sm" href="${postMailto}">Post a Vacancy</a></div>
<button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button>
</nav></div></header>
<a id="top"></a>
${landingBody}
<footer class="site-footer"><div class="container">
<div class="footer-grid">
<div class="footer-col"><div class="footer-brand"><svg class="logo" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" rx="10" fill="#4f46e5"/><path d="M20 11l11 5-11 5-11-5 11-5z" fill="#fff"/><path d="M13 18.5V23c0 1.9 3.1 3.4 7 3.4s7-1.5 7-3.4v-4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg> Edu<span style="color:#6366f1">Enlist</span></div><p>${esc(site.description)}</p><p class="powered">Powered by <strong>${esc(site.parent)}</strong></p><p style="margin-top:14px"><a href="mailto:${site.email}">${site.email}</a></p></div>
<div class="footer-col"><h4>Categories</h4><ul>${specialties.map((s) => `<li><a href="#specialties">${esc(s.name)}</a></li>`).join("")}</ul></div>
<div class="footer-col"><h4>Locations</h4><ul>${countries.map((c) => `<li><a href="#locations">Jobs in ${esc(c.short)}</a></li>`).join("")}</ul></div>
<div class="footer-col"><h4>Company</h4><ul><li><a href="mailto:${site.email}">Contact</a></li><li><a href="${postMailto}">For Schools</a></li></ul></div>
</div>
<div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</span><span>Powered by <strong style="color:#fff">${esc(site.parent)}</strong></span></div>
</div></footer>
<script>${mainJs.replace('window.location.href = "/jobs/" + (qs ? "?" + qs : "");', 'var _t=document.getElementById("featured"); if(_t)_t.scrollIntoView({behavior:"smooth"});')}</script>
</body>
</html>`;
fs.writeFileSync(path.join(out, "landing.html"), landing);
console.log(`✓ Landing page:    ${(landing.length / 1024).toFixed(0)}KB → dist-standalone/landing.html`);
