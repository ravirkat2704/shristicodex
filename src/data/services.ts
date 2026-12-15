export interface ServiceOffering {
  id: string;
  title: string;
  eyebrow: string;
  summary: string;
  bestFor: string;
  timeline: string;
  deliverables: string[];
  techTags: string[];
  accent: 'blue' | 'violet' | 'cyan';
  whatsappText: string;
}

export const SERVICES: ServiceOffering[] = [
  {
    id: 'business-websites',
    title: 'Business Websites',
    eyebrow: 'Credibility & Lead Generation',
    summary:
      'Fast, mobile-first websites engineered to explain what you do clearly and convert visitors into WhatsApp conversations and qualified enquiries.',
    bestFor: 'Service businesses, agencies, clinics, consultants & local brands',
    timeline: '2–3 Weeks',
    deliverables: [
      'Custom responsive design tailored to your brand',
      'Clear service pages, trust signals & conversion CTAs',
      'WhatsApp & email enquiry integration',
      'Technical SEO, Open Graph & fast Core Web Vitals',
    ],
    techTags: ['React / Vite', 'SEO Ready', 'Mobile-First', 'WhatsApp CTA'],
    accent: 'blue',
    whatsappText:
      'Hi ShristiCodex, I am interested in a Business Website for my company. Can we discuss scope and timeline?',
  },
  {
    id: 'web-applications',
    title: 'Web Applications',
    eyebrow: 'Custom Workflows & Dashboards',
    summary:
      'Purpose-built internal tools, booking systems, client portals, and management dashboards designed around how your team actually works.',
    bestFor: 'Growing teams replacing spreadsheets with structured systems',
    timeline: '4–8 Weeks',
    deliverables: [
      'Requirement discovery & workflow architecture',
      'Role-friendly dashboards, catalogues & reporting views',
      'Clean API integrations & scalable data models',
      'Staging walkthroughs before production launch',
    ],
    techTags: ['TypeScript', 'Custom Dashboards', 'Workflow Automation', 'API-First'],
    accent: 'violet',
    whatsappText:
      'Hi ShristiCodex, I need a custom Web Application / Business System. I would like to schedule a scope-first discussion.',
  },
  {
    id: 'ecommerce-solutions',
    title: 'E-Commerce Solutions',
    eyebrow: 'Online Storefronts That Convert',
    summary:
      'Bespoke online stores with fast product filtering, clean mobile checkout flows, and straightforward order & catalogue management.',
    bestFor: 'D2C brands, retail stores, boutiques & specialty catalogues',
    timeline: '3–6 Weeks',
    deliverables: [
      'High-converting storefront & category architecture',
      'Product variants, search & mobile-friendly cart flow',
      'Order, customer & inventory management setup',
      'Payment gateway & WhatsApp order support options',
    ],
    techTags: ['Storefront UI', 'Product Catalogue', 'Checkout UX', 'Order Ops'],
    accent: 'cyan',
    whatsappText:
      'Hi ShristiCodex, I want to build an E-Commerce Solution for my brand. Can we talk about requirements?',
  },
];
