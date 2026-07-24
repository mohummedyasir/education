import { site, countries, specialties, employmentTypeLabels } from "../data/config.mjs";
import {
  esc,
  jobUrl,
  jobSlug,
  formatSalary,
  orgInitials,
  jobCard,
  countryBySlug,
  specialtyBySlug,
  icons,
} from "./templates.mjs";

/* ==================== JSON-LD ==================== */

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.baseUrl,
    logo: site.baseUrl + "/assets/favicon.svg",
    description: site.description,
    email: site.email,
    parentOrganization: { "@type": "Organization", name: site.parent },
    sameAs: Object.values(site.social),
    address: {
      "@type": "PostalAddress",
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: site.baseUrl + "/jobs/?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: site.baseUrl + it.path,
    })),
  };
}

export function jobPostingLd(job) {
  const country = countryBySlug[job.country];
  const specialty = specialtyBySlug[job.specialty];
  const descriptionHtml =
    `<p>${esc(job.summary)}</p>` +
    `<p><strong>Key responsibilities:</strong></p><ul>` +
    job.responsibilities.map((r) => `<li>${esc(r)}</li>`).join("") +
    `</ul><p><strong>Requirements:</strong></p><ul>` +
    job.requirements.map((r) => `<li>${esc(r)}</li>`).join("") +
    `</ul>` +
    (job.benefits ? `<p><strong>Benefits:</strong> ${esc(job.benefits)}</p>` : "");

  const ld = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: descriptionHtml,
    datePosted: job.datePosted,
    validThrough: job.validThrough,
    employmentType: job.employmentType,
    industry: "Education",
    occupationalCategory: specialty?.name,
    hiringOrganization: {
      "@type": "Organization",
      name: job.organization,
      sameAs: site.baseUrl,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.city,
        addressRegion: job.city,
        addressCountry: country?.code,
      },
    },
    identifier: {
      "@type": "PropertyValue",
      name: site.name,
      value: job.id,
    },
    url: site.baseUrl + jobUrl(job),
    directApply: true,
  };

  if (job.salaryMin) {
    ld.baseSalary = {
      "@type": "MonetaryAmount",
      currency: job.salaryCurrency,
      value: {
        "@type": "QuantitativeValue",
        minValue: job.salaryMin,
        maxValue: job.salaryMax || job.salaryMin,
        unitText: job.salaryUnit,
      },
    };
  }
  return ld;
}

export function itemListLd(jobs, name) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: jobs.length,
    itemListElement: jobs.map((job, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: site.baseUrl + jobUrl(job),
      name: job.title,
    })),
  };
}

/* ==================== PAGE CONTENT ==================== */

function countJobs(jobs, key, val) {
  return jobs.filter((j) => j[key] === val).length;
}

const ACCENTS = {
  teaching: ["#4f46e5", "#e0e7ff"],
  leadership: ["#7c3aed", "#ede9fe"],
  "early-years": ["#ec4899", "#fce7f3"],
  "higher-education": ["#0ea5e9", "#e0f2fe"],
  "special-education": ["#10b981", "#d1fae5"],
  "support-admin": ["#f59e0b", "#fef3c7"],
};
const AVATAR_COLORS = ["#4f46e5", "#ec4899", "#7c3aed", "#f59e0b", "#0ea5e9"];

export const faqData = [
  {
    q: "How do I find teaching jobs in the Gulf?",
    a: "Search EduEnlist by job title, subject or country, then apply directly to the school. We list verified classroom teacher, school leadership, early years, SEN and higher-education vacancies across the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain — all in one place, completely free for jobseekers.",
  },
  {
    q: "Do I need a teaching licence or attestation to work in the Gulf?",
    a: "Most schools require a recognised teaching qualification, and each country has its own regulator — KHDA, ADEK, SPEA and the UAE Teacher Licensing System in the UAE, ETEC in Saudi Arabia, MOEHE in Qatar, the Ministry of Education in Kuwait and Oman, and BQA in Bahrain. Your degree and teaching certificate usually need to be attested. Every EduEnlist listing notes the credentials required, and our team can guide you through attestation.",
  },
  {
    q: "Are teaching salaries in the Gulf tax-free?",
    a: "In most GCC countries salaries are tax-free, and international-school packages frequently include free or subsidised accommodation, annual flights home, family medical insurance, tuition-fee discounts for your children and end-of-service gratuity — significantly increasing take-home pay compared with many other regions.",
  },
  {
    q: "Is EduEnlist free for teachers and jobseekers?",
    a: "Absolutely. Browsing and applying to jobs on EduEnlist is 100% free for educators — there are no agency fees, ever. Schools and employers pay to advertise their vacancies.",
  },
  {
    q: "Which curricula and roles does EduEnlist cover?",
    a: "EduEnlist covers all six Gulf Cooperation Council countries across British (National Curriculum, IGCSE, A-Level), American, IB and national curricula — including classroom teachers, school leadership, early years and KG, higher education, special education (SEN) and academic support and administration roles.",
  },
];

export function homeContent(jobs) {
  const featured = jobs.filter((j) => j.featured).slice(0, 6);
  const featuredCards = (featured.length ? featured : jobs.slice(0, 6)).map(jobCard).join("");
  const floatJobs = (featured.length ? featured : jobs).slice(0, 3);

  const floatCards = floatJobs
    .map((j, i) => {
      const c = countryBySlug[j.country];
      return `
        <div class="float-card c${i + 1}">
          <div class="fc-top">
            <div class="fc-logo">${esc(orgInitials(j.organization))}</div>
            <div><h4>${esc(j.title)}</h4><p class="fc-org">${esc(j.organization)}</p></div>
          </div>
          <div class="fc-meta">
            <span class="fc-tag">📍 ${esc(j.city)}, ${esc(c?.short || "")}</span>
            ${formatSalary(j) ? `<span class="fc-tag pay">${esc(formatSalary(j))}</span>` : ""}
          </div>
        </div>`;
    })
    .join("");

  const specialtyTiles = specialties
    .map((s) => {
      const [a, soft] = ACCENTS[s.slug] || ["#4f46e5", "#e0e7ff"];
      return `
      <a class="tile grad reveal" href="/specialties/${s.slug}/" style="--accent:${a};--accent-soft:${soft}">
        <div class="tile-icon">${icons[s.icon] || "🎓"}</div>
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.blurb)}</p>
        <span class="tile-count tile-arrow">${countJobs(jobs, "specialty", s.slug)} open roles →</span>
      </a>`;
    })
    .join("");

  const countryTiles = countries
    .map(
      (c) => `
      <a class="tile reveal" href="/locations/${c.slug}/">
        <div class="tile-flag">${c.emoji}</div>
        <h3>Jobs in ${esc(c.short)}</h3>
        <span class="tile-count tile-arrow">${countJobs(jobs, "country", c.slug)} open roles →</span>
      </a>`
    )
    .join("");

  const countryOptions = countries
    .map((c) => `<option value="${c.slug}">${esc(c.short)}</option>`)
    .join("");

  // SEO internal-link cloud: category × country combos + landing pages
  const popular = [];
  ["teaching", "leadership", "early-years", "special-education"].forEach((sp) => {
    ["united-arab-emirates", "saudi-arabia", "qatar"].forEach((co) => {
      const s = specialtyBySlug[sp], c = countryBySlug[co];
      popular.push(`<a href="/jobs/?specialty=${sp}&country=${co}">${esc(s.name.replace(/ &.*/, "").replace(/\s*\(.*/, ""))} jobs in ${esc(c.short)}</a>`);
    });
  });
  countries.forEach((c) => popular.push(`<a href="/locations/${c.slug}/">Teaching jobs in ${esc(c.short)}</a>`));
  const popularCloud = popular.join("");

  const testimonials = [
    { q: "I moved from Manchester to Dubai in one term. EduEnlist made finding a KHDA-friendly British school effortless.", n: "Laura M.", r: "Year 4 Teacher · UAE" },
    { q: "As a head of department, I wanted to compare packages across the Gulf. This was the only place that had them all side by side.", n: "David O.", r: "Head of Science · Qatar" },
    { q: "No agency fees, direct contact with the school, and clear info on attestation. Exactly what a teaching job board should be.", n: "Aisha R.", r: "EYFS Lead · Saudi Arabia" },
  ];
  const testiCards = testimonials
    .map((t, i) => `
      <div class="card testi reveal">
        <div class="stars">★★★★★</div>
        <p class="quote">${esc(t.q)}</p>
        <div class="who"><div class="avatar" style="background:${AVATAR_COLORS[i % AVATAR_COLORS.length]}">${esc(t.n[0])}</div><div><strong>${esc(t.n)}</strong><span>${esc(t.r)}</span></div></div>
      </div>`)
    .join("");

  const faqItems = faqData
    .map((f) => `<details class="card reveal" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:700;color:var(--ink-900);font-size:1.05rem">${esc(f.q)}</summary><p style="margin:14px 0 0;color:var(--ink-600)">${esc(f.a)}</p></details>`)
    .join("");

  return `
  <section class="hero">
    <div class="container">
      <div class="hero-grid">
        <div>
          <span class="pill live"><span class="dot"></span> ${jobs.length}+ live education jobs across the GCC</span>
          <h1 style="margin-top:16px">The Gulf's #1 <span class="hl">Education Jobs</span> Platform</h1>
          <p class="lede">Find and apply to verified teaching, school leadership, early years, SEN and higher-education roles at leading schools and universities across the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain.</p>
          <form class="search-card" data-hero-search action="/jobs/" method="get">
            <div class="field">
              <label for="q">What</label>
              <input id="q" name="q" type="text" placeholder="Job title, subject or keyword" autocomplete="off">
            </div>
            <div class="field">
              <label for="country">Where</label>
              <select id="country" name="country">
                <option value="">All Gulf countries</option>
                ${countryOptions}
              </select>
            </div>
            <button class="btn btn-primary search-submit" type="submit">Search Jobs</button>
          </form>
          <div class="hero-badges">
            <span class="pill">🇦🇪 UAE</span>
            <span class="pill">🇸🇦 Saudi Arabia</span>
            <span class="pill">🇶🇦 Qatar</span>
            <span class="pill">🇰🇼 Kuwait</span>
            <span class="pill">🇴🇲 Oman</span>
            <span class="pill">🇧🇭 Bahrain</span>
          </div>
          <p style="margin-top:20px;font-size:.84rem;color:rgba(255,255,255,.72)">Powered by <strong style="color:#fff">${esc(site.parent)}</strong></p>
        </div>
        <div class="hero-cards" aria-hidden="true">${floatCards}</div>
      </div>
    </div>
  </section>

  <div class="trust">
    <div class="container">
      <p>Trusted by educators &amp; leading Gulf schools and universities</p>
      <div class="logo-strip">
        <span class="logo-chip"><span class="lc-dot">🎓</span> Gulf International School</span>
        <span class="logo-chip"><span class="lc-dot">📚</span> Falcon British Academy</span>
        <span class="logo-chip"><span class="lc-dot">🏫</span> Cambridge Gulf School</span>
        <span class="logo-chip"><span class="lc-dot">🌟</span> Vision International School</span>
        <span class="logo-chip"><span class="lc-dot">🏛️</span> Al Noor University</span>
      </div>
    </div>
  </div>

  <section>
    <div class="container">
      <div class="stats big">
        <div class="stat"><div class="num" data-count="${jobs.length}" data-suffix="+">${jobs.length}+</div><div class="lbl">Live vacancies</div></div>
        <div class="stat"><div class="num" data-count="6">6</div><div class="lbl">Gulf countries</div></div>
        <div class="stat"><div class="num" data-count="${specialties.length}">${specialties.length}</div><div class="lbl">Categories</div></div>
        <div class="stat"><div class="num">100%</div><div class="lbl">Free to apply</div></div>
      </div>
    </div>
  </section>

  <section class="bg-soft" id="specialties">
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">Browse by category</p>
        <h2>Find your role in education</h2>
        <p>From frontline classroom teaching to school leadership and higher education, explore opportunities tailored to your career.</p>
      </div>
      <div class="grid grid-3">${specialtyTiles}</div>
    </div>
  </section>

  <section id="featured">
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">Handpicked openings</p>
        <h2>Featured education jobs</h2>
        <p>Current vacancies from leading Gulf schools and universities, updated regularly.</p>
      </div>
      <div class="grid grid-2">${featuredCards}</div>
      <div class="center" style="margin-top:36px"><a class="btn btn-primary" href="/jobs/">View all ${jobs.length} jobs →</a></div>
    </div>
  </section>

  <section class="bg-soft">
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">Why the Gulf</p>
        <h2>A teaching career worth relocating for</h2>
        <p>The GCC offers some of the most rewarding education packages and fastest-growing school systems in the world.</p>
      </div>
      <div class="grid grid-4">
        <div class="benefit reveal"><div class="b-icon">💰</div><div><h3>Tax-free salaries</h3><p>Keep more of what you earn, with packages that often include housing and annual flights.</p></div></div>
        <div class="benefit reveal"><div class="b-icon">🪪</div><div><h3>Licensing support</h3><p>Clear guidance on KHDA, ADEK, the UAE Teacher Licence, ETEC, MOEHE and BQA.</p></div></div>
        <div class="benefit reveal"><div class="b-icon">🏫</div><div><h3>World-class schools</h3><p>Teach in outstanding British, American and IB schools with modern facilities.</p></div></div>
        <div class="benefit reveal"><div class="b-icon">👨‍👩‍👧</div><div><h3>Family-friendly</h3><p>Medical insurance, annual flights and discounted school tuition for your children.</p></div></div>
      </div>
    </div>
  </section>

  <section id="locations">
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">Browse by country</p>
        <h2>Education jobs by Gulf country</h2>
        <p>Explore roles, curricula and licensing routes across all six GCC nations.</p>
      </div>
      <div class="grid grid-3">${countryTiles}</div>
    </div>
  </section>

  <section class="bg-soft">
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">Loved by educators</p>
        <h2>Teachers trust EduEnlist</h2>
      </div>
      <div class="grid grid-3">${testiCards}</div>
    </div>
  </section>

  <section>
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">How it works</p>
        <h2>Your Gulf teaching career in three steps</h2>
      </div>
      <div class="grid grid-3">
        <div class="step reveal"><h3>Search &amp; discover</h3><p>Filter hundreds of verified education roles by country, category and contract type.</p></div>
        <div class="step reveal"><h3>Apply with confidence</h3><p>Submit your application directly to schools and universities — no middlemen, no fees for jobseekers.</p></div>
        <div class="step reveal"><h3>Land in the Gulf</h3><p>Get support on teacher licensing, degree attestation (KHDA, ADEK, ETEC, MOEHE, BQA) and relocation.</p></div>
      </div>
    </div>
  </section>

  <section id="licensing"><div class="container">
    <div class="license-band reveal">
      <div class="license-copy">
        <p class="eyebrow" style="color:#c7d2fe">Teacher Licensing &amp; Attestation Division</p>
        <h2>Not licensed or attested for the Gulf yet? We'll handle it.</h2>
        <p>Many great educators miss out simply because their qualifications aren't attested or their teaching licence isn't in place. Our dedicated division manages the entire process for you — <strong>KHDA, ADEK, SPEA, the UAE Teacher Licence, ETEC, MOEHE and BQA</strong> — plus degree and certificate attestation, so you can start applying with confidence.</p>
        <ul class="license-list">
          <li>✓ Eligibility assessment &amp; document review</li>
          <li>✓ Degree &amp; teaching-certificate attestation (MOFA / embassy)</li>
          <li>✓ Teacher-licence application &amp; equivalency guidance</li>
          <li>✓ Full application &amp; follow-up to your approval</li>
        </ul>
      </div>
      <div class="license-cta">
        <h3 style="color:#fff;margin:0 0 6px">Yes, I'm willing to get licensed</h3>
        <p style="color:rgba(255,255,255,.8);font-size:.92rem;margin:0 0 18px">Opt in and our credentials team will reach out with your personalised roadmap. No obligation.</p>
        <a class="btn btn-primary btn-block" href="mailto:${site.licensingEmail}?subject=${encodeURIComponent("I'm willing to get licensed/attested for the Gulf")}&body=${encodeURIComponent("Hi EduEnlist Credentials Division,\n\nI'd like help getting licensed and attested to teach in the Gulf. My details:\n\nRole (teacher / leadership / early years / SEN / higher education): \nSubject / phase: \nTarget country (UAE / Saudi Arabia / Qatar / Kuwait / Oman / Bahrain): \nCurrent qualifications: \nYears of experience: \nFull name: \nPhone / WhatsApp: \n\nThank you,")}">Get me licensed →</a>
        <p style="color:rgba(255,255,255,.65);font-size:.8rem;text-align:center;margin:12px 0 0">Free assessment · Handled end to end</p>
      </div>
    </div>
  </div></section>

  <section class="bg-soft">
    <div class="container">
      <div class="section-head reveal">
        <p class="eyebrow">Popular searches</p>
        <h2>Explore education jobs in the Gulf</h2>
      </div>
      <div class="chip-cloud">${popularCloud}</div>
    </div>
  </section>

  <section>
    <div class="container" style="max-width:820px">
      <div class="section-head reveal">
        <p class="eyebrow">FAQ</p>
        <h2>Everything you need to know</h2>
      </div>
      ${faqItems}
    </div>
  </section>

  <section>
    <div class="container">
      <div class="alert-band reveal">
        <h2>Never miss a Gulf teaching job</h2>
        <p>Get new teaching, leadership and support vacancies delivered to your inbox. Free, and unsubscribe anytime.</p>
        <form class="alert-form" data-alert-form>
          <input type="email" name="email" placeholder="your.email@example.com" required aria-label="Email for job alerts">
          <button class="btn btn-primary" type="submit">Get job alerts</button>
        </form>
        <p class="alert-ok" data-ok style="display:none">✓ You're subscribed! We'll email you the latest Gulf education jobs.</p>
      </div>
    </div>
  </section>

  <section class="bg-teal cta-band">
    <div class="container">
      <h2>Hiring teaching talent in the Gulf?</h2>
      <p style="max-width:60ch;margin:0 auto 24px">Reach thousands of qualified, licence-ready educators across the GCC. Post your vacancy on EduEnlist today.</p>
      <a class="btn btn-ghost" href="/employers/">Post a Vacancy</a>
      <a class="btn btn-outline" href="/contact/">Talk to our team</a>
    </div>
  </section>`;
}

export function faqLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqData.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function jobsListContent(jobs) {
  const cards = jobs.map(jobCard).join("");
  const countryOptions = countries.map((c) => `<option value="${c.slug}">${esc(c.short)}</option>`).join("");
  const specialtyOptions = specialties.map((s) => `<option value="${s.slug}">${esc(s.name)}</option>`).join("");
  const typeOptions = Object.entries(employmentTypeLabels)
    .map(([k, v]) => `<option value="${k}">${esc(v)}</option>`)
    .join("");

  return `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>All Jobs</span></nav>
      <h1>Education Jobs in the Gulf</h1>
      <p class="muted">Browse ${jobs.length} live vacancies across the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain.</p>
    </div>
  </section>
  <section style="padding-top:32px">
    <div class="container">
      <div class="filters">
        <input type="search" data-filter-q placeholder="Search job title, school or keyword…" aria-label="Search jobs">
        <select data-filter-country aria-label="Filter by country"><option value="">All countries</option>${countryOptions}</select>
        <select data-filter-specialty aria-label="Filter by category"><option value="">All categories</option>${specialtyOptions}</select>
        <select data-filter-type aria-label="Filter by job type"><option value="">Any type</option>${typeOptions}</select>
      </div>
      <div class="results-meta">
        <span><strong data-result-count>${jobs.length}</strong> job<span>s</span> found</span>
      </div>
      <div class="job-list" data-job-list>${cards}</div>
      <div class="empty-state" data-empty style="display:none">
        <h3>No jobs match your filters</h3>
        <p>Try broadening your search or <a href="/jobs/">reset all filters</a>.</p>
      </div>
    </div>
  </section>`;
}

export function jobDetailContent(job, relatedJobs) {
  const country = countryBySlug[job.country];
  const specialty = specialtyBySlug[job.specialty];
  const salary = formatSalary(job);
  const posted = new Date(job.datePosted).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const related = relatedJobs.map(jobCard).join("");

  return `
  <div class="job-header">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a> / <a href="/jobs/">Jobs</a> / <a href="/specialties/${specialty?.slug}/">${esc(specialty?.name)}</a> / <span>${esc(job.title)}</span>
      </nav>
      <div class="job-org-row" style="margin-top:14px">
        <div class="job-logo" aria-hidden="true">${esc(orgInitials(job.organization))}</div>
        <div>
          <div class="muted" style="font-size:.95rem">${esc(job.organization)}</div>
        </div>
        ${job.featured ? '<span class="tag featured">★ Featured</span>' : ""}
      </div>
      <h1>${esc(job.title)}</h1>
      <div class="job-meta">
        <span class="tag">📍 ${esc(job.city)}, ${esc(country?.name)}</span>
        <span class="tag">${esc(employmentTypeLabels[job.employmentType] || "")}</span>
        ${salary ? `<span class="tag salary">${esc(salary)}</span>` : ""}
        <span class="tag">${icons[specialty?.icon] || "🎓"} ${esc(specialty?.name)}</span>
      </div>
    </div>
  </div>

  <div class="job-detail">
    <div class="container">
      <div class="job-layout">
        <div class="prose">
          <p style="font-size:1.1rem;color:var(--ink-700)">${esc(job.summary)}</p>
          <h2>Key responsibilities</h2>
          <ul>${job.responsibilities.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
          <h2>Requirements</h2>
          <ul>${job.requirements.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
          ${job.benefits ? `<h2>What's on offer</h2><p>${esc(job.benefits)}</p>` : ""}
          <h2>About teaching in ${esc(country?.short)}</h2>
          <p>${esc(country?.blurb)}</p>
        </div>
        <aside class="apply-box">
          <div class="card">
            <a class="btn btn-primary btn-block" href="mailto:${site.email}?subject=${encodeURIComponent(`Application: ${job.title} (${job.id})`)}&body=${encodeURIComponent(`Hi EduEnlist team,\n\nI would like to apply for the role of ${job.title} at ${job.organization} (${job.city}).\n\nRole reference: ${job.id}\n\nPlease find my CV attached.\n\nName:\nCurrent role:\nYears of experience:\nCurrent location:\nQualifications / licence:\n\nThank you,`)}">Apply for this role</a>
            <p class="muted" style="font-size:.82rem;text-align:center;margin:12px 0 18px">Free for jobseekers · No agency fees</p>
            <dl>
              <dt>School / Employer</dt><dd>${esc(job.organization)}</dd>
              <dt>Location</dt><dd>${esc(job.city)}, ${esc(country?.short)}</dd>
              <dt>Category</dt><dd>${esc(specialty?.name)}</dd>
              <dt>Type</dt><dd>${esc(employmentTypeLabels[job.employmentType] || "")}</dd>
              ${salary ? `<dt>Salary</dt><dd>${esc(salary)}</dd>` : ""}
              <dt>Posted</dt><dd>${esc(posted)}</dd>
            </dl>
          </div>
          <div class="card" style="margin-top:16px">
            <h3 style="font-size:1rem">Share this job</h3>
            <p class="muted" style="font-size:.85rem;margin:0">Know someone who'd be a great fit? Send them the link.</p>
          </div>
        </aside>
      </div>

      ${related ? `<div style="margin-top:64px"><h2>Similar ${esc(specialty?.name?.toLowerCase())} jobs</h2><div class="grid grid-2" style="margin-top:24px">${related}</div></div>` : ""}
    </div>
  </div>`;
}

export function locationContent(country, jobs) {
  const cards = jobs.map(jobCard).join("");
  const cityList = country.cities.map((c) => `<span class="tag">📍 ${esc(c)}</span>`).join(" ");
  return `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/jobs/">Jobs</a> / <span>${esc(country.short)}</span></nav>
      <h1>${country.emoji} Education Jobs in ${esc(country.name)}</h1>
      <p class="muted" style="max-width:70ch">${esc(country.blurb)}</p>
      <div class="job-meta" style="margin-top:14px">${cityList}</div>
    </div>
  </section>
  <section style="padding-top:40px">
    <div class="container">
      <div class="results-meta"><span><strong>${jobs.length}</strong> education job${jobs.length === 1 ? "" : "s"} in ${esc(country.short)}</span><a href="/jobs/?country=${country.slug}" class="btn btn-outline btn-sm">Filter all jobs →</a></div>
      ${jobs.length ? `<div class="job-list">${cards}</div>` : `<div class="empty-state"><h3>No live roles in ${esc(country.short)} right now</h3><p><a href="/jobs/">Browse all Gulf jobs →</a></p></div>`}
    </div>
  </section>
  <section class="bg-soft">
    <div class="container">
      <div class="section-head"><h2>Working as an educator in ${esc(country.short)}</h2></div>
      <div class="prose" style="max-width:760px;margin:0 auto">
        <p>${esc(country.name)} continues to invest heavily in its education sector, creating strong demand for internationally trained teachers, school leaders, early-years specialists and SEN professionals. Salaries are typically tax-free, and many schools provide accommodation, annual flights and discounted tuition for teachers' children.</p>
        <p>EduEnlist lists verified vacancies from reputable ${esc(country.short)} schools and universities and can support you through the licensing, attestation and relocation process. Create job alerts to be first to hear about new openings.</p>
      </div>
    </div>
  </section>`;
}

export function specialtyContent(specialty, jobs) {
  const cards = jobs.map(jobCard).join("");
  return `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/jobs/">Jobs</a> / <span>${esc(specialty.name)}</span></nav>
      <h1>${icons[specialty.icon] || "🎓"} ${esc(specialty.name)} Jobs in the Gulf</h1>
      <p class="muted" style="max-width:70ch">${esc(specialty.blurb)} Explore ${esc(specialty.name.toLowerCase())} vacancies across all six GCC countries.</p>
    </div>
  </section>
  <section style="padding-top:40px">
    <div class="container">
      <div class="results-meta"><span><strong>${jobs.length}</strong> ${esc(specialty.name.toLowerCase())} job${jobs.length === 1 ? "" : "s"} available</span><a href="/jobs/?specialty=${specialty.slug}" class="btn btn-outline btn-sm">Filter all jobs →</a></div>
      ${jobs.length ? `<div class="job-list">${cards}</div>` : `<div class="empty-state"><h3>No live ${esc(specialty.name.toLowerCase())} roles right now</h3><p><a href="/jobs/">Browse all Gulf jobs →</a></p></div>`}
    </div>
  </section>`;
}

export function employersContent() {
  return `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>For Schools</span></nav>
      <h1>Hire licence-ready teaching talent across the Gulf</h1>
      <p class="muted" style="max-width:70ch">Post your vacancies on EduEnlist and reach thousands of qualified teachers, school leaders, early-years and SEN professionals actively seeking roles in the GCC.</p>
    </div>
  </section>
  <section>
    <div class="container">
      <div class="grid grid-3">
        <div class="card"><h3>🎯 Targeted reach</h3><p>Your roles are seen by educators filtering by exactly your country, curriculum and category.</p></div>
        <div class="card"><h3>🔍 Google-indexed</h3><p>Every listing is structured for Google Jobs, multiplying your visibility across search.</p></div>
        <div class="card"><h3>🪪 Credential-aware</h3><p>Candidates understand KHDA, ADEK, UAE Teacher Licence, ETEC, MOEHE and BQA requirements up front.</p></div>
      </div>
      <div class="grid grid-2" style="margin-top:48px;align-items:center">
        <div>
          <p class="eyebrow">Post a job</p>
          <h2>Tell us about your vacancy</h2>
          <p class="muted">Submit the details below and our team will get your role live — usually within one business day. Prefer to talk first? Email <a href="mailto:${site.email}">${site.email}</a>.</p>
        </div>
        <form class="form-grid card" data-mailto="${site.email}" data-subject="New job posting — EduEnlist">
          <div class="form-row"><label for="org">School / organisation name</label><input id="org" name="org" data-label="Organisation" required></div>
          <div class="form-row"><label for="cemail">Work email</label><input id="cemail" name="email" data-label="Work email" type="email" required></div>
          <div class="form-row"><label for="role">Role title</label><input id="role" name="role" data-label="Role title" required></div>
          <div class="form-row"><label for="ccountry">Country</label>
            <select id="ccountry" name="country" data-label="Country">${countries.map((c) => `<option value="${esc(c.short)}">${esc(c.short)}</option>`).join("")}</select>
          </div>
          <div class="form-row"><label for="details">Role details</label><textarea id="details" name="details" data-label="Role details" rows="4" placeholder="Brief description, curriculum, requirements and salary range"></textarea></div>
          <button class="btn btn-primary" type="submit">Submit vacancy</button>
          <p class="form-note" data-ok style="display:none;color:var(--teal-700)">✓ Opening your email app to send us the details. We'll get your role live within one business day.</p>
        </form>
      </div>
    </div>
  </section>`;
}

export function aboutContent() {
  return `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>About</span></nav>
      <h1>About EduEnlist</h1>
      <p class="muted" style="max-width:70ch">The Gulf's dedicated education careers platform — a ${esc(site.parent)} company.</p>
    </div>
  </section>
  <section class="content">
    <div class="container">
      <div class="prose">
        <p>EduEnlist connects educators with schools and universities across the six GCC countries — the United Arab Emirates, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain. We focus exclusively on education, so every listing is relevant and every candidate is understood.</p>
        <h2>Why we exist</h2>
        <p>The Gulf is one of the fastest-growing education markets in the world, yet finding the right role — and understanding the licensing and attestation route to get there — can be confusing. EduEnlist brings verified vacancies, clear credential guidance (KHDA, ADEK, SPEA, UAE Teacher Licence, ETEC, MOEHE, BQA) and a jobseeker-first experience together in one place.</p>
        <h2>For jobseekers</h2>
        <p>Browsing and applying is completely free. There are no agency fees, ever. Filter by country, category and contract type, and apply directly to schools and universities.</p>
        <h2>For schools</h2>
        <p>Reach thousands of licence-ready educators actively looking for GCC roles. Every listing is optimised for Google Jobs, extending your reach far beyond our site. <a href="/employers/">Post a job →</a></p>
        <h2>Part of Business Umbrella</h2>
        <p>EduEnlist operates under the ${esc(site.parent)} group, bringing together recruitment, technology and regional expertise to serve the Gulf education community.</p>
      </div>
    </div>
  </section>`;
}

export function contactContent() {
  return `
  <section class="page-hero">
    <div class="container">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <span>Contact</span></nav>
      <h1>Get in touch</h1>
      <p class="muted" style="max-width:70ch">Questions about a role, licensing, attestation or posting a vacancy? We'd love to hear from you.</p>
    </div>
  </section>
  <section class="content">
    <div class="container">
      <div class="grid grid-2" style="align-items:start">
        <form class="form-grid card" data-mailto="${site.email}" data-subject="Contact enquiry — EduEnlist">
          <div class="form-row"><label for="name">Full name</label><input id="name" name="name" data-label="Name" required></div>
          <div class="form-row"><label for="email">Email</label><input id="email" name="email" data-label="Email" type="email" required></div>
          <div class="form-row"><label for="subject">Subject</label><input id="subject" name="subject" data-label="Subject"></div>
          <div class="form-row"><label for="message">Message</label><textarea id="message" name="message" data-label="Message" rows="5" required></textarea></div>
          <button class="btn btn-primary" type="submit">Send message</button>
          <p class="form-note" data-ok style="display:none;color:var(--teal-700)">✓ Opening your email app so you can send us your message.</p>
        </form>
        <div>
          <div class="card">
            <h3>Contact details</h3>
            <p class="muted" style="font-size:.95rem">Email<br><a href="mailto:${site.email}">${site.email}</a></p>
            <p class="muted" style="font-size:.95rem">Based in<br>${esc(site.address.locality)}, ${esc(site.address.country)}</p>
            <p class="muted" style="font-size:.95rem">Serving<br>UAE · Saudi Arabia · Qatar · Kuwait · Oman · Bahrain</p>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

export function notFoundContent() {
  return `
  <section class="content" style="text-align:center;padding:96px 0">
    <div class="container">
      <p class="eyebrow">Error 404</p>
      <h1>Page not found</h1>
      <p class="muted">The page you're looking for may have moved or the job may have closed.</p>
      <div style="margin-top:24px"><a class="btn btn-primary" href="/">Back to home</a> <a class="btn btn-outline" href="/jobs/">Browse jobs</a></div>
    </div>
  </section>`;
}
