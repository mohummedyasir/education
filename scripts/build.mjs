import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site, countries, specialties } from "../data/config.mjs";
import { layout, jobSlug, jobUrl } from "../src/templates.mjs";
import {
  organizationLd,
  websiteLd,
  faqLd,
  breadcrumbLd,
  jobPostingLd,
  itemListLd,
  homeContent,
  jobsListContent,
  jobDetailContent,
  locationContent,
  specialtyContent,
  employersContent,
  aboutContent,
  contactContent,
  notFoundContent,
} from "../src/pages.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

/* ---------- fs helpers ---------- */
function clean(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}
function write(relPath, content) {
  const full = path.join(dist, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}
// Pretty URL: "/about/" -> dist/about/index.html ; "/" -> dist/index.html
function writePage(urlPath, html) {
  const rel = urlPath === "/" ? "index.html" : path.join(urlPath.replace(/^\/|\/$/g, ""), "index.html");
  write(rel, html);
}

/* ---------- load & sort data ---------- */
const jobs = JSON.parse(fs.readFileSync(path.join(root, "data/jobs.json"), "utf8"));
jobs.sort((a, b) => new Date(b.datePosted) - new Date(a.datePosted));

const urls = []; // for sitemap: { path, changefreq, priority, lastmod }
const addUrl = (p, priority = 0.6, changefreq = "weekly", lastmod) =>
  urls.push({ path: p, priority, changefreq, lastmod });

/* ---------- build ---------- */
clean(dist);

// Home
writePage(
  "/",
  layout({
    title: `${site.name} — ${site.tagline} | Gulf Education Jobs`,
    description: site.description,
    path: "/",
    jsonLd: [organizationLd(), websiteLd(), faqLd()],
    content: homeContent(jobs),
  })
);
addUrl("/", 1.0, "daily");

// All jobs
writePage(
  "/jobs/",
  layout({
    title: `Education Jobs in the Gulf — Browse ${jobs.length} Vacancies | ${site.name}`,
    description: `Browse ${jobs.length} live education jobs across the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain. Teachers, school leaders, early years, SEN and higher education. Free to apply.`,
    path: "/jobs/",
    jsonLd: [breadcrumbLd([{ name: "Home", path: "/" }, { name: "Jobs", path: "/jobs/" }]), itemListLd(jobs, "Education jobs in the Gulf")],
    content: jobsListContent(jobs),
  })
);
addUrl("/jobs/", 0.9, "daily");

// Individual job pages
for (const job of jobs) {
  const related = jobs.filter((j) => j.specialty === job.specialty && j.id !== job.id).slice(0, 2);
  const country = countries.find((c) => c.slug === job.country);
  const specialty = specialties.find((s) => s.slug === job.specialty);
  const p = jobUrl(job);
  writePage(
    p,
    layout({
      title: `${job.title} — ${job.organization}, ${job.city} | ${site.name}`,
      description: `${job.summary} Apply now on ${site.name}.`,
      path: p,
      ogType: "article",
      jsonLd: [
        jobPostingLd(job),
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Jobs", path: "/jobs/" },
          { name: specialty?.name, path: `/specialties/${specialty?.slug}/` },
          { name: job.title, path: p },
        ]),
      ],
      content: jobDetailContent(job, related),
    })
  );
  addUrl(p, 0.8, "weekly", job.datePosted);
}

// Country / location landing pages
for (const country of countries) {
  const countryJobs = jobs.filter((j) => j.country === country.slug);
  const p = `/locations/${country.slug}/`;
  writePage(
    p,
    layout({
      title: `Education Jobs in ${country.name} (${country.short}) — ${countryJobs.length} Vacancies | ${site.name}`,
      description: `Find education jobs in ${country.name}. ${countryJobs.length} live roles for teachers, school leaders, early years and SEN. Tax-free salaries. Apply free on ${site.name}.`,
      path: p,
      jsonLd: [
        breadcrumbLd([{ name: "Home", path: "/" }, { name: "Jobs", path: "/jobs/" }, { name: country.short, path: p }]),
        itemListLd(countryJobs, `Education jobs in ${country.name}`),
      ],
      content: locationContent(country, countryJobs),
    })
  );
  addUrl(p, 0.8, "daily");
}

// Specialty landing pages
for (const specialty of specialties) {
  const specialtyJobs = jobs.filter((j) => j.specialty === specialty.slug);
  const p = `/specialties/${specialty.slug}/`;
  writePage(
    p,
    layout({
      title: `${specialty.name} Jobs in the Gulf — ${specialtyJobs.length} Vacancies | ${site.name}`,
      description: `${specialty.blurb} Browse ${specialtyJobs.length} ${specialty.name.toLowerCase()} jobs across the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain.`,
      path: p,
      jsonLd: [
        breadcrumbLd([{ name: "Home", path: "/" }, { name: "Jobs", path: "/jobs/" }, { name: specialty.name, path: p }]),
        itemListLd(specialtyJobs, `${specialty.name} jobs in the Gulf`),
      ],
      content: specialtyContent(specialty, specialtyJobs),
    })
  );
  addUrl(p, 0.8, "daily");
}

// Static pages
writePage("/employers/", layout({
  title: `Post an Education Job in the Gulf — For Schools | ${site.name}`,
  description: `Hire licence-ready teachers, school leaders, early-years and SEN professionals across the GCC. Post your vacancy on ${site.name} and reach thousands of qualified educators.`,
  path: "/employers/",
  jsonLd: breadcrumbLd([{ name: "Home", path: "/" }, { name: "For Schools", path: "/employers/" }]),
  content: employersContent(),
}));
addUrl("/employers/", 0.7, "monthly");

writePage("/about/", layout({
  title: `About ${site.name} — Gulf Education Careers Platform`,
  description: `EduEnlist is the Gulf's dedicated education job board, a ${site.parent} company, connecting educators with schools and universities across all six GCC countries.`,
  path: "/about/",
  jsonLd: breadcrumbLd([{ name: "Home", path: "/" }, { name: "About", path: "/about/" }]),
  content: aboutContent(),
}));
addUrl("/about/", 0.5, "monthly");

writePage("/contact/", layout({
  title: `Contact ${site.name}`,
  description: `Get in touch with ${site.name} about teaching roles, licensing, attestation or posting a vacancy in the Gulf.`,
  path: "/contact/",
  jsonLd: breadcrumbLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact/" }]),
  content: contactContent(),
}));
addUrl("/contact/", 0.5, "monthly");

// 404
write("404.html", layout({
  title: `Page not found | ${site.name}`,
  description: "The page you were looking for could not be found.",
  path: "/404.html",
  noindex: true,
  content: notFoundContent(),
}));

/* ---------- assets ---------- */
fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
fs.copyFileSync(path.join(root, "src/styles.css"), path.join(dist, "assets/styles.css"));
fs.copyFileSync(path.join(root, "src/main.js"), path.join(dist, "assets/main.js"));

// Favicon (SVG) — graduation cap
write("assets/favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#4f46e5"/><path d="M20 11l11 5-11 5-11-5 11-5z" fill="#fff"/><path d="M13 18.5V23c0 1.9 3.1 3.4 7 3.4s7-1.5 7-3.4v-4.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M31 16v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`);

// Social share image (SVG, 1200x630)
write("assets/og-image.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3730a3"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><g transform="translate(90,150)"><rect width="90" height="90" rx="22" fill="#fff"/><path d="M45 28l25 11-25 11-25-11 25-11z" fill="#4f46e5"/><path d="M29 45v10c0 4.4 7.2 8 16 8s16-3.6 16-8V45" fill="none" stroke="#4f46e5" stroke-width="4.5" stroke-linejoin="round"/><path d="M70 39v14" stroke="#4f46e5" stroke-width="4.5" stroke-linecap="round"/></g><text x="200" y="215" font-family="Arial, sans-serif" font-size="52" font-weight="800" fill="#fff">EduEnlist</text><text x="90" y="360" font-family="Arial, sans-serif" font-size="70" font-weight="800" fill="#fff">Education Jobs</text><text x="90" y="440" font-family="Arial, sans-serif" font-size="70" font-weight="800" fill="#c7d2fe">Across the Gulf</text><text x="90" y="530" font-family="Arial, sans-serif" font-size="34" fill="#a5b4fc">UAE · Saudi Arabia · Qatar · Kuwait · Oman · Bahrain</text></svg>`);

// Web manifest
write("site.webmanifest", JSON.stringify({
  name: site.name,
  short_name: site.name,
  description: site.description,
  start_url: "/",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#4f46e5",
  icons: [{ src: "/assets/favicon.svg", sizes: "any", type: "image/svg+xml" }],
}, null, 2));

/* ---------- robots.txt ---------- */
write("robots.txt", `User-agent: *
Allow: /

Sitemap: ${site.baseUrl}/sitemap.xml
`);

/* ---------- sitemap.xml ---------- */
const today = new Date().toISOString().slice(0, 10);
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url><loc>${site.baseUrl}${u.path}</loc><lastmod>${u.lastmod || today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority.toFixed(1)}</priority></url>`
    )
    .join("\n") +
  `\n</urlset>\n`;
write("sitemap.xml", sitemap);

/* ---------- CNAME for custom domain (GitHub Pages) ---------- */
write("CNAME", site.domain + "\n");

console.log(`✓ Built ${urls.length} pages + ${jobs.length} jobs → dist/`);
console.log(`  Home, Jobs, ${jobs.length} job pages, ${countries.length} locations, ${specialties.length} specialties, employers, about, contact, 404`);
console.log(`  + sitemap.xml, robots.txt, site.webmanifest, assets`);
