export interface FaqItem {
  question: string;
  answer: string;
  category: 'Pricing & Scope' | 'Timelines & Process' | 'Ownership & Tech' | 'Website Care';
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Pricing & Scope',
    question: 'Why do you provide custom project quotes instead of fixed packages for builds?',
    answer:
      'Every business has different workflows. A 5-page service website and a custom booking or inventory system require completely different effort. Scoping first ensures you only pay for what your business actually needs—with a clear, fixed quote before any code is written.',
  },
  {
    category: 'Pricing & Scope',
    question: 'What budget range should I expect for a typical project?',
    answer:
      'Focused business websites typically start from ₹15,000–₹35,000 depending on pages and custom features, while e-commerce platforms and custom web applications generally fall in the ₹30,000–₹1,00,000+ range. We will always give you an honest assessment during our initial chat.',
  },
  {
    category: 'Timelines & Process',
    question: 'How long does it take to launch a website or web application?',
    answer:
      'Most business websites launch within 2–3 weeks once content and requirements are finalized. E-commerce stores and custom web applications typically take 4–8 weeks depending on complexity and review cycles.',
  },
  {
    category: 'Timelines & Process',
    question: 'How does the process start?',
    answer:
      'You can either fill out our Request a Quote form or message us directly on WhatsApp (+91 9265150356). We review your goals, ask clarifying questions, and prepare a clear scope and timeline before starting.',
  },
  {
    category: 'Ownership & Tech',
    question: 'Who owns the domain, hosting, and source code?',
    answer:
      'You do. We always recommend registering your domain and hosting under your own business accounts so you retain 100% ownership and control, with zero vendor lock-in.',
  },
  {
    category: 'Ownership & Tech',
    question: 'Will my website work well on mobile phones and rank on Google?',
    answer:
      'Yes. Every site we build is mobile-first, fast-loading, and structured with clean semantic HTML, per-page meta tags, Open Graph previews, sitemap.xml, and technical SEO best practices.',
  },
  {
    category: 'Website Care',
    question: 'Do I need an Annual Website Care plan?',
    answer:
      'It is completely optional, though most clients choose Essential Care (₹7,999/yr) or Business Care (₹14,999/yr) for peace of mind—covering regular health checks, updates, and small content changes without needing to hire someone ad-hoc.',
  },
  {
    category: 'Website Care',
    question: 'What counts as a "small change" under Annual Website Care?',
    answer:
      'Small changes include updating text, swapping photos, adding a testimonial, updating pricing or seasonal banners, or tweaking contact details. Larger new pages or new application features are scoped separately.',
  },
];
