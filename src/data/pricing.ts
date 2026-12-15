export interface ProjectPricingTier {
  id: string;
  title: string;
  priceLabel: string;
  startingAt: string;
  badge?: string;
  description: string;
  includes: string[];
  planParam: string;
  whatsappText: string;
}

export interface CarePlan {
  id: string;
  title: string;
  annualPrice: string;
  monthlyEquivalent: string;
  badge?: string;
  description: string;
  features: string[];
  planParam: string;
  whatsappText: string;
}

export const PROJECT_PRICING: ProjectPricingTier[] = [
  {
    id: 'business-websites',
    title: 'Business Websites',
    priceLabel: 'Custom project quote',
    startingAt: 'Typical scope: ₹15,000 – ₹35,000',
    description:
      'Designed around your brand, services, and lead-generation goals—built for speed, clarity, and mobile conversion.',
    includes: [
      'Custom responsive UI & structured copy layout',
      'WhatsApp + serverless enquiry form integration',
      'On-page SEO, sitemap & Open Graph setup',
      'Clean handover & launch support',
    ],
    planParam: 'Business Website',
    whatsappText: 'Hi ShristiCodex, I would like a custom quote for a Business Website.',
  },
  {
    id: 'web-applications',
    title: 'Web Applications',
    priceLabel: 'Custom project quote',
    startingAt: 'Typical scope: ₹40,000 – ₹1,00,000+',
    badge: 'SCOPE FIRST',
    description:
      'Tailored portals, booking engines, and business management dashboards scoped clearly before development starts.',
    includes: [
      'Detailed workflow & requirement specification',
      'Custom UI modules, filters & admin views',
      'API & third-party service integrations',
      'Milestone-based delivery & staging review',
    ],
    planParam: 'Web Application',
    whatsappText: 'Hi ShristiCodex, I would like to discuss a Scope-First quote for a Web Application.',
  },
  {
    id: 'ecommerce-solutions',
    title: 'E-Commerce Solutions',
    priceLabel: 'Custom project quote',
    startingAt: 'Typical scope: ₹30,000 – ₹85,000+',
    description:
      'Conversion-focused online storefronts built to showcase products cleanly and simplify order management.',
    includes: [
      'Storefront, collections & product detail pages',
      'Mobile-optimized cart & checkout experience',
      'Order, stock & customer management',
      'Payment & shipping workflow integration',
    ],
    planParam: 'E-Commerce Website',
    whatsappText: 'Hi ShristiCodex, I would like a custom quote for an E-Commerce Solution.',
  },
];

export const CARE_PLANS: CarePlan[] = [
  {
    id: 'essential-care',
    title: 'Essential Care',
    annualPrice: '₹7,999 / year',
    monthlyEquivalent: '~₹667/mo',
    description: 'Reliable baseline care to keep your business website healthy, secure, and up to date.',
    features: [
      'Up to 4 small content/image updates per year',
      'Quarterly uptime, SSL & broken-link checks',
      'Dependency & security monitoring',
      'Priority WhatsApp & email support',
    ],
    planParam: 'Essential Care (₹7,999/year)',
    whatsappText: 'Hi ShristiCodex, I am interested in the Essential Care annual plan (₹7,999/year).',
  },
  {
    id: 'business-care',
    title: 'Business Care',
    annualPrice: '₹14,999 / year',
    monthlyEquivalent: '~₹1,250/mo',
    badge: 'RECOMMENDED',
    description: 'For active businesses that update offers, pages, or seasonal content throughout the year.',
    features: [
      'Up to 8 small updates per year',
      'Monthly website health & performance checks',
      'SEO metadata & enquiry form delivery verification',
      'Fast-track WhatsApp & email support',
    ],
    planParam: 'Business Care (₹14,999/year)',
    whatsappText: 'Hi ShristiCodex, I would like to sign up for the Business Care plan (₹14,999/year).',
  },
  {
    id: 'growth-ops-care',
    title: 'Growth & Ops Care',
    annualPrice: '₹24,999 / year',
    monthlyEquivalent: '~₹2,083/mo',
    description: 'Proactive care and bi-monthly audits for high-traffic e-commerce stores and custom web apps.',
    features: [
      'Up to 12 small updates per year',
      'Bi-monthly speed, Core Web Vitals & funnel audit',
      'Priority turnaround on urgent fixes',
      'Dedicated WhatsApp support channel',
    ],
    planParam: 'Growth & Ops Care (₹24,999/year)',
    whatsappText: 'Hi ShristiCodex, I am interested in the Growth & Ops Care plan (₹24,999/year).',
  },
];

export const CARE_POLICY_NOTES = [
  'A "small update" covers text, pricing, banner, or image swaps (up to ~30 mins per request). New pages or custom features are scoped separately.',
  'Unused annual updates do not roll over to the next billing year.',
  'Domain renewals, third-party hosting, and paid API/email subscriptions are billed directly at actuals under your own account.',
] as const;
