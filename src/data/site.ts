export const SITE = {
  brandName: 'ShristiCodex',
  tagline: 'Digital Solutions',
  domain: 'https://shristicodex.shristicodexpvt.workers.dev',
  locale: 'en_IN',
  location: 'India',
  email: 'shristicodexpvt@gmail.com',
  phoneDisplay: '+91 9265150356',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '919265150356',
  businessHours: 'Monday–Saturday, 10:00 AM–6:00 PM IST',
  availabilityNote: 'Calls and consultations are by appointment and subject to availability.',
  logo: '/images/branding/shristicodex-logo.webp',
  ogDefault: '/images/og-default.png',
} as const;

export const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Process', to: '/process' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About', to: '/about' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
] as const;

export const TEAM_MEMBERS = [
  {
    name: 'Ravi R K',
    role: 'CEO & Founder',
    phoneDisplay: '+91 9265150356',
    phoneDigits: '919265150356',
    image: '/images/branding/Ravi.webp',
    bio: 'Leads product architecture, full-stack engineering, and scope-first delivery—turning complex business workflows into fast, reliable digital systems.',
    whatsappText: 'Hi Ravi, I visited ShristiCodex and would like to discuss a project with you.',
  },
  {
    name: 'Priyanshu Joshi',
    role: 'Chief Marketing Officer (CMO)',
    phoneDisplay: '+91 9054432257',
    phoneDigits: '919054432257',
    image: '/images/branding/priyanshu-joshi.jpg',
    bio: 'Drives brand positioning, client growth strategy, and conversion-focused digital experiences that help businesses turn online traffic into loyal customers.',
    whatsappText: 'Hi Priyanshu, I visited ShristiCodex and would like to discuss growing my business online.',
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      'ShristiCodex mapped out our entire package catalogue and booking enquiry flow before writing a single line of code. Our team saves hours every week.',
    author: 'Aarav Mehta',
    role: 'Founder, TravelGo Holidays',
    tag: 'Travel & Booking',
  },
  {
    quote:
      'We needed both a customer-facing menu and an internal order & inventory tracker that our staff could actually use on busy weekends. Clean, fast, and reliable.',
    author: 'Neha Kulkarni',
    role: 'Co-owner, Brew & Crumb Cafe',
    tag: 'Business Systems',
  },
  {
    quote:
      'No bloated agency jargon—just clear requirements, honest timelines, and a storefront that looks sharp on every phone our customers use.',
    author: 'Rohan Deshmukh',
    role: 'Director, UrbanThread Studio',
    tag: 'E-Commerce',
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Understand',
    subtitle: 'Business workflow first',
    description:
      'We start by listening to how your business actually operates—your customers, bottlenecks, manual spreadsheets, and goals—before recommending any technology.',
    deliverables: ['Discovery call or WhatsApp brief', 'Audience & workflow mapping', 'Honest feasibility check'],
  },
  {
    step: '02',
    title: 'Plan & Scope',
    subtitle: 'Clear requirements & fixed milestones',
    description:
      'You receive a plain-English scope document outlining pages, features, timelines, and exact investment—no hidden surprises midway through the build.',
    deliverables: ['Written scope & sitemap', 'Milestone schedule', 'Transparent quote'],
  },
  {
    step: '03',
    title: 'Design & Build',
    subtitle: 'Modern engineering & responsive UI',
    description:
      'We craft a fast, mobile-first interface backed by clean, maintainable code, SEO structure, and real-world testing across devices.',
    deliverables: ['Mobile-first UI design', 'Staging preview link', 'Performance & SEO setup'],
  },
  {
    step: '04',
    title: 'Review & Launch',
    subtitle: 'Smooth handover & ongoing care',
    description:
      'We walk you through every screen, connect your domain and analytics, and provide optional Annual Website Care so your site stays sharp long after launch.',
    deliverables: ['Live deployment & SSL', 'Team walkthrough & handover', 'Optional Annual Care plan'],
  },
] as const;
