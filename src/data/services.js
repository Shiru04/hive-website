export const SERVICES = [
  {
    slug: "google-ads",
    title: "Google Ads & Performance Marketing",
    shortTitle: "Google Ads",
    subtitle: "Search, Local Services and Display (when it makes sense)",
    description:
      "We design, implement and maintain campaigns focused on qualified leads, not just clicks. Every campaign is tied to a clear business objective.",
    bullets: [
      "Account structure and cleanup",
      "Conversion & call tracking setup",
      "Bid and budget optimization",
      "Monthly reporting with insights and actions",
    ],
    metaTitle: "Google Ads Management for Service Businesses",
    metaDescription:
      "Hive Media designs and manages Google Ads campaigns focused on qualified leads for service businesses. Search, Local Services and Display — tied to real business results.",
    heroTagline: "Campaigns built around qualified leads, not clicks.",
    heroDescription:
      "Most agencies optimize for impressions and CTR. We optimize for booked jobs. Every campaign we build starts with your sales process and works backward to the ad.",
    process: [
      {
        step: "1",
        title: "Audit & discovery",
        text: "We review your current account (or start from scratch), map your services to high-intent keywords, and set up proper conversion tracking.",
      },
      {
        step: "2",
        title: "Campaign build",
        text: "We structure campaigns by service line, geography and intent level. Every ad group has a clear objective tied to a real business outcome.",
      },
      {
        step: "3",
        title: "Launch & optimize",
        text: "We launch, monitor search terms daily for the first 30 days, and cut waste aggressively. Bid adjustments are based on lead quality, not just volume.",
      },
      {
        step: "4",
        title: "Report & iterate",
        text: "Monthly reports show exactly how many leads came in, what they cost, and what we are doing next. No vanity metrics.",
      },
    ],
    includes: [
      "Google Search campaigns",
      "Google Local Services Ads",
      "Display retargeting (when it makes sense)",
      "Conversion and call tracking setup",
      "Landing page recommendations",
      "Negative keyword management",
      "Competitor analysis",
      "Monthly performance reports",
    ],
    idealFor:
      "Service businesses spending $1,500+/month on Google Ads who want to stop wasting budget on unqualified clicks and start tracking real leads.",
    relatedSlugs: ["seo", "analytics", "websites"],
  },
  {
    slug: "websites",
    title: "Websites & Landing Pages",
    shortTitle: "Websites",
    subtitle: "Instant load speed, zero lost visitors",
    description:
      "Your website should load fast, explain what you do clearly and make it easy for visitors to contact you. We design and build with that in mind.",
    bullets: [
      "UX strategy and information architecture",
      "Conversion-focused copywriting",
      "Responsive design on all devices",
      "Technical SEO best practices",
    ],
    metaTitle: "Website Design & Development for Service Businesses",
    metaDescription:
      "Hive Media builds fast, conversion-focused websites for service businesses. Built on Next.js for speed, SEO and lead generation — starting at $3,500.00, with managed hosting starting at $149.00/mo.",
    heroTagline: "Websites that load fast, explain clearly and convert.",
    heroDescription:
      "Your website is where ad traffic lands, where organic visitors decide to call, and where prospects judge your credibility. We build sites that do all three well.",
    process: [
      {
        step: "1",
        title: "Strategy & wireframes",
        text: "We map out your service pages, conversion paths, and content structure before writing a single line of code.",
      },
      {
        step: "2",
        title: "Design & copy",
        text: "We write conversion-focused copy and design the UI to match your brand — clean, professional, and built to sell.",
      },
      {
        step: "3",
        title: "Development",
        text: "We build with Next.js and Tailwind for speed and SEO, with Payload CMS so you can edit your own content. Every page scores 90+ on Lighthouse.",
      },
      {
        step: "4",
        title: "Launch & handoff",
        text: "We launch, verify tracking is working, and hand off with documentation. Optional monthly management keeps it hosted, updated and supported.",
      },
    ],
    includes: [
      "UX strategy and sitemap",
      "Conversion-focused copywriting",
      "Responsive design (mobile-first)",
      "Next.js + Tailwind development",
      "Payload CMS to edit your own content",
      "Technical SEO setup",
      "Google Analytics and Tag Manager",
      "Contact forms and lead capture",
      "Performance optimization (Lighthouse 90+)",
    ],
    idealFor:
      "Service businesses that need a website that actually converts visitors into leads — not just a digital brochure.",
    relatedSlugs: ["seo", "google-ads", "analytics"],
    plans: [
      { id: "website", amount: 3500 },
      { id: "management", amount: 149, interval: "month" },
    ],
  },
  {
    slug: "seo",
    title: "SEO Fundamentals",
    shortTitle: "SEO",
    subtitle: "Technical, on-page and local",
    description:
      "We align your website structure, content and metadata so search engines understand your business and send the right people to you.",
    bullets: [
      "Keyword and intent research",
      "On-page optimization and metadata",
      "Internal linking and structure",
      "Local SEO for service areas",
    ],
    metaTitle: "SEO Services for Service Businesses",
    metaDescription:
      "Hive Media provides technical, on-page and local SEO for service businesses. We align your site structure and content with search intent to drive organic leads.",
    heroTagline: "Get found by the people already searching for your services.",
    heroDescription:
      "SEO is not about tricks or hacks. It is about making sure your website is structured, written and optimized so search engines understand what you do and who you serve.",
    process: [
      {
        step: "1",
        title: "Technical audit",
        text: "We crawl your site, fix indexing issues, improve page speed, and ensure your site structure makes sense to search engines.",
      },
      {
        step: "2",
        title: "Keyword mapping",
        text: "We research what your potential customers are actually searching for and map those terms to specific pages on your site.",
      },
      {
        step: "3",
        title: "On-page optimization",
        text: "We optimize titles, descriptions, headings, content and internal links to match search intent.",
      },
      {
        step: "4",
        title: "Local SEO",
        text: "We optimize your Google Business Profile, build local citations, and target service area keywords.",
      },
    ],
    includes: [
      "Technical SEO audit and fixes",
      "Keyword and intent research",
      "Title, meta and heading optimization",
      "Internal linking strategy",
      "Google Business Profile optimization",
      "Local citation building",
      "Schema markup implementation",
      "Monthly ranking reports",
    ],
    idealFor:
      "Service businesses that want to show up in Google when people search for what they do — without relying solely on paid ads.",
    relatedSlugs: ["websites", "google-ads", "analytics"],
  },
  {
    slug: "internal-tools",
    title: "Internal Tools & Operations Hub",
    shortTitle: "Internal Tools",
    subtitle: "Custom CRM-style tools for service businesses",
    description:
      "We build internal web apps to manage leads, projects, quotes and invoices so your team has one place to operate.",
    bullets: [
      "Lead and client management",
      "Quotes and invoices",
      "Task and project tracking",
      "Role-based access and security",
    ],
    metaTitle: "Custom Internal Tools for Service Businesses",
    metaDescription:
      "Hive Media builds custom CRM-style web apps for service businesses — lead management, quotes, invoices, project tracking. One place to run your operations.",
    heroTagline: "One place to manage leads, quotes, projects and invoices.",
    heroDescription:
      "Your team should not be juggling spreadsheets, sticky notes and three different apps. We build a single internal tool that fits the way your business actually works.",
    process: [
      {
        step: "1",
        title: "Process mapping",
        text: "We document your current workflow — from lead intake to invoicing — and identify bottlenecks and manual steps.",
      },
      {
        step: "2",
        title: "Design & prototype",
        text: "We design the interface with your team, building clickable prototypes before writing code.",
      },
      {
        step: "3",
        title: "Development",
        text: "We build the tool with React and Node.js, with role-based access, real-time updates, and mobile responsiveness.",
      },
      {
        step: "4",
        title: "Training & support",
        text: "We onboard your team, handle the data migration, and provide ongoing support and feature development.",
      },
    ],
    includes: [
      "Process and workflow mapping",
      "Custom UI design",
      "Lead and client management",
      "Quote and invoice generation",
      "Project and task tracking",
      "Role-based access control",
      "Reporting dashboards",
      "Mobile-responsive design",
    ],
    idealFor:
      "Service businesses managing 50+ leads per month who have outgrown spreadsheets and need a custom operations platform.",
    relatedSlugs: ["analytics", "websites", "consulting"],
  },
  {
    slug: "analytics",
    title: "Analytics & Reporting",
    shortTitle: "Analytics",
    subtitle: "Make decisions with clear data",
    description:
      "We configure tracking and reporting so you can understand where your leads come from and how campaigns perform.",
    bullets: [
      "Google Analytics & Tag Manager setup",
      "Event and conversion tracking",
      "Lead source attribution",
      "Custom, easy-to-read reports",
    ],
    metaTitle: "Analytics & Reporting for Service Businesses",
    metaDescription:
      "Hive Media sets up Google Analytics, Tag Manager, event tracking and custom reporting so you know exactly where your leads come from and what is working.",
    heroTagline: "Know exactly where your leads come from and what is working.",
    heroDescription:
      "You cannot improve what you cannot measure. We set up tracking and reporting so every decision your team makes is backed by data, not guesses.",
    process: [
      {
        step: "1",
        title: "Tracking audit",
        text: "We audit your current analytics and tracking setup, identify gaps, and fix what is broken.",
      },
      {
        step: "2",
        title: "Implementation",
        text: "We set up Google Analytics 4, Tag Manager, conversion events, and call tracking properly.",
      },
      {
        step: "3",
        title: "Attribution setup",
        text: "We connect ad platforms, organic traffic and referral sources so you can see which channels drive real leads.",
      },
      {
        step: "4",
        title: "Custom reporting",
        text: "We build simple, visual reports that show what matters — leads, cost per lead, conversion rates — not vanity metrics.",
      },
    ],
    includes: [
      "Google Analytics 4 setup",
      "Google Tag Manager configuration",
      "Conversion and event tracking",
      "Call tracking integration",
      "Lead source attribution",
      "Cross-platform reporting",
      "Custom dashboards",
      "Monthly reporting cadence",
    ],
    idealFor:
      "Businesses that are spending on marketing but do not know which channels are actually generating leads and revenue.",
    relatedSlugs: ["google-ads", "seo", "websites"],
  },
  {
    slug: "consulting",
    title: "Consulting & Technical Support",
    shortTitle: "Consulting",
    subtitle: "For teams that already run campaigns",
    description:
      "If your team already runs ads or manages the website, we can come in as technical and strategy support.",
    bullets: [
      "Audits and action plans",
      "Implementation support",
      "Code-level troubleshooting",
      "Ongoing advisory",
    ],
    metaTitle: "Digital Marketing Consulting & Technical Support",
    metaDescription:
      "Hive Media provides consulting and technical support for teams that run their own marketing. Audits, implementation support, code-level troubleshooting and ongoing advisory.",
    heroTagline: "Expert support for teams that already run their own marketing.",
    heroDescription:
      "You do not need another agency to take over. You need someone who can audit what you have, tell you what to fix, and help you implement it — on your terms.",
    process: [
      {
        step: "1",
        title: "Audit",
        text: "We review your ads, website, tracking and internal processes to identify the biggest opportunities and risks.",
      },
      {
        step: "2",
        title: "Action plan",
        text: "We deliver a prioritized list of recommendations with estimated impact and effort for each.",
      },
      {
        step: "3",
        title: "Implementation support",
        text: "We can implement the changes ourselves or guide your team through the execution, depending on what you need.",
      },
      {
        step: "4",
        title: "Ongoing advisory",
        text: "Monthly check-ins to review progress, answer questions, and adjust the strategy as your business evolves.",
      },
    ],
    includes: [
      "Full marketing and technical audit",
      "Prioritized action plan",
      "Implementation support",
      "Code-level troubleshooting",
      "Strategy advisory sessions",
      "Team training and enablement",
      "Vendor evaluation and management",
      "Monthly check-ins and reporting",
    ],
    idealFor:
      "Businesses with an in-house marketing team or existing agency that need expert guidance, a second opinion, or hands-on technical support.",
    relatedSlugs: ["google-ads", "analytics", "seo"],
  },
];

export function getServiceBySlug(slug) {
  return SERVICES.find((s) => s.slug === slug) || null;
}

export function getRelatedServices(slug, limit = 3) {
  const service = getServiceBySlug(slug);
  if (!service) return [];
  return service.relatedSlugs
    .map((s) => getServiceBySlug(s))
    .filter(Boolean)
    .slice(0, limit);
}
