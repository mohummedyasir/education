// Site-wide configuration for EduEnlist
export const site = {
  name: "EduEnlist",
  legalName: "EduEnlist — a Business Umbrella company",
  domain: "eduenlist.com",
  baseUrl: "https://eduenlist.com",
  tagline: "Education Careers Across the Gulf",
  description:
    "EduEnlist is the Gulf region's dedicated education job board. Find and apply to teaching, school leadership, early years, higher education and academic support jobs across the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain.",
  email: "careers@eduenlist.com",
  licensingEmail: "credentials@eduenlist.com",
  phone: "+971 4 000 0000",
  address: {
    locality: "Dubai",
    region: "Dubai",
    country: "United Arab Emirates",
  },
  social: {
    linkedin: "https://www.linkedin.com/company/eduenlist",
    twitter: "https://twitter.com/eduenlist",
    facebook: "https://www.facebook.com/eduenlist",
    instagram: "https://www.instagram.com/eduenlist",
  },
  // Twitter handle for cards
  twitterHandle: "@eduenlist",
  // Parent brand
  parent: "Business Umbrella",
};

// Gulf countries covered — used for landing pages, filters and SEO.
export const countries = [
  {
    slug: "united-arab-emirates",
    name: "United Arab Emirates",
    short: "UAE",
    code: "AE",
    emoji: "🇦🇪",
    cities: ["Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ras Al Khaimah"],
    blurb:
      "The UAE has the Gulf's largest international-schools market, with British, American, IB and Indian curricula across Dubai, Abu Dhabi and Sharjah. KHDA, ADEK and SPEA regulate schools, and the UAE Teacher Licensing System (UTL) is the route to a recognised teaching licence.",
  },
  {
    slug: "saudi-arabia",
    name: "Saudi Arabia",
    short: "Saudi Arabia",
    code: "SA",
    emoji: "🇸🇦",
    cities: ["Riyadh", "Jeddah", "Dammam", "Mecca", "Medina"],
    blurb:
      "Saudi Arabia's Vision 2030 is driving the fastest education expansion in the region — new international schools, universities and training academies recruiting across every subject. The Education & Training Evaluation Commission (ETEC) governs teacher licensing.",
  },
  {
    slug: "qatar",
    name: "Qatar",
    short: "Qatar",
    code: "QA",
    emoji: "🇶🇦",
    cities: ["Doha", "Al Wakrah", "Al Rayyan"],
    blurb:
      "Qatar offers some of the region's most competitive teaching packages, anchored by outstanding international schools and Education City in Doha. The Ministry of Education and Higher Education (MOEHE) oversees schools and teacher standards.",
  },
  {
    slug: "kuwait",
    name: "Kuwait",
    short: "Kuwait",
    code: "KW",
    emoji: "🇰🇼",
    cities: ["Kuwait City", "Hawalli", "Salmiya"],
    blurb:
      "Kuwait's bilingual and international schools recruit steadily across primary, secondary and support roles, with tax-free salaries and family-friendly packages. The Ministry of Education's Private Education Department approves teaching staff.",
  },
  {
    slug: "oman",
    name: "Oman",
    short: "Oman",
    code: "OM",
    emoji: "🇴🇲",
    cities: ["Muscat", "Salalah", "Sohar"],
    blurb:
      "Oman combines a growing private-education sector with an outstanding quality of life. The Ministry of Education regulates schools, and demand is strong for qualified international teachers and early-years specialists.",
  },
  {
    slug: "bahrain",
    name: "Bahrain",
    short: "Bahrain",
    code: "BH",
    emoji: "🇧🇭",
    cities: ["Manama", "Riffa", "Muharraq"],
    blurb:
      "Bahrain's compact, well-regulated schools sector offers an accessible entry point to Gulf teaching. The Education & Training Quality Authority (BQA) reviews school quality, and the island is a welcoming first base for educators new to the region.",
  },
];

// Education categories / job families — used for landing pages and SEO.
export const specialties = [
  { slug: "teaching", name: "Classroom Teachers", icon: "book", blurb: "Primary, secondary and subject teachers across British, American, IB and national curricula." },
  { slug: "leadership", name: "School Leadership", icon: "cap", blurb: "Principals, vice-principals, heads of department and academic coordinators." },
  { slug: "early-years", name: "Early Years & KG", icon: "teddy", blurb: "EYFS, KG and nursery educators nurturing the Gulf's youngest learners." },
  { slug: "higher-education", name: "Higher Education", icon: "building", blurb: "University lecturers, professors, researchers and academic support staff." },
  { slug: "special-education", name: "Special Education (SEN)", icon: "puzzle", blurb: "SEN teachers, learning support, inclusion leads and educational psychologists." },
  { slug: "support-admin", name: "Support & Administration", icon: "folder", blurb: "Teaching assistants, admissions, registrars and school operations roles." },
];

export const employmentTypeLabels = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACTOR: "Contract",
  TEMPORARY: "Supply / Temporary",
};
