export type PortfolioCategory = 'Travel & Booking' | 'Business Systems' | 'E-commerce';

export interface CaseStudy {
  slug: string;
  title: string;
  category: PortfolioCategory;
  tagline: string;
  summary: string;
  clientType: string;
  timeline: string;
  stack: string[];
  heroImage: string;
  gallery: {
    src: string;
    label: string;
    caption: string;
  }[];
  challenge: string;
  solution: string;
  highlights: string[];
  outcomes: { label: string; value: string }[];
}

export interface LiveShowcaseSite {
  id: string;
  title: string;
  category: string;
  url: string;
  mobilePreviewImage: string;
  tagline: string;
  highlights: string[];
  accent: 'blue' | 'violet' | 'cyan';
  whatsappText: string;
}

export const LIVE_SHOWCASE_SITES: LiveShowcaseSite[] = [
  {
    id: 'aurelle-cafe',
    title: 'Aurelle Cafe',
    category: 'Cafe & Hospitality',
    url: 'https://aurelle-cafe.vercel.app/',
    mobilePreviewImage: '/images/work/aurelle-cafe-mobile.jpg',
    tagline: 'Warm editorial cafe storefront with interactive menu, signature specials, and table/order flow.',
    highlights: ['Interactive Menu', 'Mobile-First UI', 'Brand Storytelling'],
    accent: 'cyan',
    whatsappText:
      'Hi ShristiCodex, I saw the Aurelle Cafe live website demo and would like a similar website for my business.',
  },
  {
    id: 'vayra-fashion',
    title: 'Vayra Fashion',
    category: 'Fashion & E-Commerce',
    url: 'https://vayrafashion.vercel.app/',
    mobilePreviewImage: '/images/work/vayra-fashion-mobile.jpg',
    tagline: 'Modern apparel storefront with curated collections, product showcase, and clean shopping UX.',
    highlights: ['Lookbook Hero', 'Collection Grid', 'Conversion UX'],
    accent: 'violet',
    whatsappText:
      'Hi ShristiCodex, I saw the Vayra Fashion live website demo and want to build a similar e-commerce storefront.',
  },
  {
    id: 'sip-crumb',
    title: 'Sip & Crumb',
    category: 'Bakery & Beverage',
    url: 'https://sip-crumb-theta.vercel.app/',
    mobilePreviewImage: '/images/work/sip-crumb-mobile.jpg',
    tagline: 'Inviting bakery & coffee shop web experience crafted for local discovery and quick customer action.',
    highlights: ['Menu Showcase', 'Responsive Layout', 'Fast Load'],
    accent: 'blue',
    whatsappText:
      'Hi ShristiCodex, I saw the Sip & Crumb live website demo and would like something similar for my brand.',
  },
  {
    id: 'estate-india',
    title: 'Estate India',
    category: 'Real Estate & Property',
    url: 'https://estate-india.vercel.app/',
    mobilePreviewImage: '/images/work/estate-india-mobile.jpg',
    tagline: 'Modern real estate showcase with property discovery, location highlights, and direct buyer enquiry flow.',
    highlights: ['Property Listings', 'Lead Capture', 'Mobile-First UI'],
    accent: 'blue',
    whatsappText:
      'Hi ShristiCodex, I saw the Estate India live website demo and would like a similar real estate website.',
  },
];

export const PORTFOLIO_CATEGORIES: Array<'All' | PortfolioCategory> = [
  'All',
  'Travel & Booking',
  'Business Systems',
  'E-commerce',
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'travelgo-travel-packages-platform',
    title: 'Travel Packages Platform',
    category: 'Travel & Booking',
    tagline: 'Destination discovery, curated package catalogue, booking workflow & admin dashboard.',
    summary:
      'A high-converting travel platform built to turn destination browsers into qualified holiday enquiries with structured itineraries and instant WhatsApp + form booking.',
    clientType: 'Holiday & Tour Operator',
    timeline: '4 Weeks',
    stack: ['React', 'TypeScript', 'Booking Workflow', 'Admin Dashboard', 'SEO'],
    heroImage: '/images/work/travelgo-homepage.webp',
    gallery: [
      {
        src: '/images/work/travelgo-homepage.webp',
        label: 'Homepage & Discovery',
        caption: 'Destination-first hero with quick search and curated seasonal packages.',
      },
      {
        src: '/images/work/travelgo-packages.webp',
        label: 'Package Catalogue',
        caption: 'Filterable tour packages with transparent pricing, duration, and inclusions.',
      },
      {
        src: '/images/work/travelgo-admin.webp',
        label: 'Operations Dashboard',
        caption: 'Centralized view to manage package listings, enquiries, and seasonal updates.',
      },
    ],
    challenge:
      'Tour operators often lose leads when itineraries are buried in PDFs and WhatsApp forwards. Visitors needed a fast way to compare packages by budget and duration on mobile.',
    solution:
      'We structured a clean destination discovery flow, filterable package cards with clear day-by-day highlights, and a unified enquiry & admin dashboard for rapid follow-up.',
    highlights: [
      'Destination & category filtering with instant visual hierarchy',
      'Mobile-first itinerary cards built for WhatsApp sharing',
      'Dedicated admin interface for updating packages & tracking leads',
    ],
    outcomes: [
      { label: 'Enquiry Flow', value: '2-Click' },
      { label: 'Mobile UX', value: '100% Responsive' },
      { label: 'Catalogue Management', value: 'Self-Serve Admin' },
    ],
  },
  {
    slug: 'cafe-management-system',
    title: 'Cafe Management System',
    category: 'Business Systems',
    tagline: 'Customer food website, interactive menu, online orders, inventory & reports dashboard.',
    summary:
      'An end-to-end digital system uniting a mouth-watering customer storefront with a practical kitchen, order, and inventory dashboard.',
    clientType: 'Hospitality & Specialty Cafe',
    timeline: '5 Weeks',
    stack: ['Web Application', 'Order Flow', 'Inventory Tracking', 'Sales Reports'],
    heroImage: '/images/work/cafe-homepage.webp',
    gallery: [
      {
        src: '/images/work/cafe-homepage.webp',
        label: 'Customer Storefront',
        caption: 'Appetizing menu showcase, featured specials, and frictionless online ordering.',
      },
      {
        src: '/images/work/cafe-admin-dashboard.webp',
        label: 'Inventory & Reports',
        caption: 'Real-time order queue, stock alerts, and daily revenue summaries.',
      },
    ],
    challenge:
      'Managing dine-in, takeaway orders, and ingredient stock across disconnected spreadsheets caused order delays and end-of-day reconciliation headaches.',
    solution:
      'We designed a cohesive cafe web app where customer orders flow directly into a clean operations dashboard with inventory levels and daily sales reporting.',
    highlights: [
      'Fast digital menu optimized for mobile browsing and repeat orders',
      'Live order status & kitchen-friendly queue layout',
      'Inventory tracking and daily sales summary dashboard',
    ],
    outcomes: [
      { label: 'Order Accuracy', value: 'Unified Queue' },
      { label: 'Stock Visibility', value: 'Real-Time' },
      { label: 'Staff Onboarding', value: '< 15 Mins' },
    ],
  },
  {
    slug: 'online-store-experience',
    title: 'Online Store Experience',
    category: 'E-commerce',
    tagline: 'Fashion storefront, structured product catalogue, shopping flow & order management.',
    summary:
      'A sleek, conversion-focused online fashion store engineered for effortless product discovery, variant selection, and streamlined order fulfillment.',
    clientType: 'Apparel & Lifestyle Brand',
    timeline: '4 Weeks',
    stack: ['E-Commerce', 'Product Catalogue', 'Cart & Checkout', 'Order Management'],
    heroImage: '/images/work/online-store-homepage.webp',
    gallery: [
      {
        src: '/images/work/online-store-homepage.webp',
        label: 'Storefront Hero',
        caption: 'Editorial-grade landing page highlighting seasonal collections and offers.',
      },
      {
        src: '/images/work/online-store-catalogue.webp',
        label: 'Product Catalogue',
        caption: 'Clean grid with category filters, size/color clarity, and quick add-to-bag.',
      },
      {
        src: '/images/work/online-store-admin.webp',
        label: 'Order & Customer Admin',
        caption: 'Track orders, fulfillment status, and customer details from one workspace.',
      },
    ],
    challenge:
      'Generic templates made the brand look cluttered on mobile and slowed down product browsing, hurting add-to-cart rates.',
    solution:
      'We built a bespoke storefront with crisp typography, fast catalogue filtering, distraction-free checkout, and an intuitive order management backend.',
    highlights: [
      'Editorial product presentation with instant category filtering',
      'Streamlined cart and checkout journey built for mobile shoppers',
      'Centralized order & customer management dashboard',
    ],
    outcomes: [
      { label: 'Browse-to-Cart', value: 'Frictionless' },
      { label: 'Visual Polish', value: 'Brand-First' },
      { label: 'Fulfillment', value: 'Single Dashboard' },
    ],
  },
  {
    slug: 'plant-management-system',
    title: 'Plant Management System',
    category: 'Business Systems',
    tagline: 'Nursery website, searchable plant catalogue, sales & inventory dashboard.',
    summary:
      'A digital storefront and inventory system tailored for plant nurseries to showcase botanical stock, care guides, and manage daily sales.',
    clientType: 'Plant Nursery & Garden Center',
    timeline: '4 Weeks',
    stack: ['Web Application', 'Catalogue System', 'Sales & Inventory', 'Mobile UI'],
    heroImage: '/images/work/nursery-homepage.webp',
    gallery: [
      {
        src: '/images/work/nursery-homepage.webp',
        label: 'Nursery Homepage',
        caption: 'Welcoming storefront showcasing indoor, outdoor, and seasonal plant collections.',
      },
      {
        src: '/images/work/nursery-catalogue.webp',
        label: 'Plant Catalogue',
        caption: 'Categorized plant directory with care details, pot sizes, and availability.',
      },
      {
        src: '/images/work/nursery-admin-dashboard.webp',
        label: 'Sales & Inventory',
        caption: 'Track stock counts, batch updates, and nursery sales in one clean view.',
      },
    ],
    challenge:
      'Nursery stock changes weekly by season and pot size, making static price lists outdated almost immediately.',
    solution:
      'We combined an inviting plant showcase website with a searchable catalogue and a practical inventory & sales dashboard for nursery staff.',
    highlights: [
      'Structured plant catalogue with sunlight, care, and size tags',
      'Quick stock updates so customers never enquire on sold-out varieties',
      'Sales and inventory overview built for non-technical staff',
    ],
    outcomes: [
      { label: 'Catalogue Sync', value: 'Live Stock' },
      { label: 'Customer Clarity', value: 'Care + Pricing' },
      { label: 'Operations', value: 'Paperless' },
    ],
  },
];
