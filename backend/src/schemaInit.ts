export interface D1LikeStatement {
  bind(...values: unknown[]): D1LikeStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<{ success: boolean; meta: Record<string, unknown>; results?: T[] }>;
  all<T = Record<string, unknown>>(): Promise<{ success: boolean; results: T[]; meta: Record<string, unknown> }>;
}

export interface D1LikeDatabase {
  prepare(query: string): D1LikeStatement;
}

const DEFAULT_FESTIVALS_2027 = [
  ['new-year-2027', 'New Year 2027', '2027-01-01', '2027-01-02', '✨ Happy New Year 2027 from ShristiCodex! Wishing you growth & success.', 'christmas', '#eab308', '#38bdf8', 1, 0, 1],
  ['uttarayan-2027', 'Uttarayan / Makar Sankranti', '2027-01-14', '2027-01-15', '🪁 Happy Uttarayan & Makar Sankranti! Let your digital presence soar high.', 'uttarayan', '#f97316', '#38bdf8', 1, 0, 2],
  ['republic-day-2027', 'Republic Day', '2027-01-26', '2027-01-26', '🇮🇳 Happy 78th Republic Day! Proudly built in India — Jai Hind.', 'republic', '#ff9933', '#138808', 1, 0, 3],
  ['maha-shivratri-2027', 'Maha Shivratri', '2027-03-06', '2027-03-06', '🔱 Har Har Mahadev! Wishing you peace and strength on Maha Shivratri.', 'shivratri', '#818cf8', '#38bdf8', 1, 0, 4],
  ['holi-2027', 'Holi — Festival of Colors', '2027-03-22', '2027-03-23', '🎨 Happy Holi! Adding vibrant colors and energy to your brand.', 'holi', '#ec4899', '#eab308', 1, 0, 5],
  ['ram-navami-2027', 'Ram Navami', '2027-04-15', '2027-04-15', '🪔 Warm wishes on the auspicious occasion of Ram Navami!', 'diwali', '#f59e0b', '#fbbf24', 1, 0, 6],
  ['independence-day-2027', 'Independence Day', '2027-08-15', '2027-08-15', '🇮🇳 Happy Independence Day! Innovating Digital India from Gujarat.', 'independence', '#ff9933', '#138808', 1, 0, 7],
  ['raksha-bandhan-2027', 'Raksha Bandhan', '2027-08-17', '2027-08-17', '🧵 Happy Raksha Bandhan! Celebrating bonds of trust & care.', 'rakhi', '#f43f5e', '#f59e0b', 1, 0, 8],
  ['janmashtami-2027', 'Janmashtami', '2027-08-25', '2027-08-25', '🦚 Happy Krishna Janmashtami! Joy, wisdom, and prosperity.', 'holi', '#3b82f6', '#eab308', 1, 0, 9],
  ['ganesh-chaturthi-2027', 'Ganesh Chaturthi', '2027-09-04', '2027-09-14', '🙏 Ganpati Bappa Morya! Auspicious beginnings for your new projects.', 'ganesh', '#f97316', '#eab308', 1, 0, 10],
  ['navratri-dussehra-2027', 'Navratri & Dussehra', '2027-10-01', '2027-10-10', '💃 Shubh Navratri & Vijayadashami! Nine nights of energy & triumph.', 'navratri', '#ec4899', '#f59e0b', 1, 0, 11],
  ['diwali-2027', 'Diwali & Gujarati New Year', '2027-10-29', '2027-11-02', '🪔 Happy Diwali & Saal Mubarak! Lighting up businesses across India.', 'diwali', '#f59e0b', '#fbbf24', 1, 0, 12],
  ['christmas-2027', 'Christmas & Year End', '2027-12-24', '2027-12-31', '❄️ Merry Christmas & Happy New Year from ShristiCodex! ✨', 'christmas', '#ef4444', '#38bdf8', 1, 0, 13],
] as const;

const DEFAULT_PACKAGES = [
  [
    'project',
    'business-websites',
    'Business Websites',
    'Custom project quote',
    'Typical scope: ₹15,000 – ₹35,000',
    '',
    'Designed around your brand, services, and lead-generation goals—built for speed, clarity, and mobile conversion.',
    JSON.stringify([
      'Custom responsive UI & structured copy layout',
      'WhatsApp + serverless enquiry form integration',
      'On-page SEO, sitemap & Open Graph setup',
      'Clean handover & launch support',
    ]),
    'Business Website',
    'Hi ShristiCodex, I would like a custom quote for a Business Website.',
    1,
  ],
  [
    'project',
    'web-applications',
    'Web Applications',
    'Custom project quote',
    'Typical scope: ₹40,000 – ₹1,00,000+',
    'SCOPE FIRST',
    'Tailored portals, booking engines, and business management dashboards scoped clearly before development starts.',
    JSON.stringify([
      'Detailed workflow & requirement specification',
      'Custom UI modules, filters & admin views',
      'API & third-party service integrations',
      'Milestone-based delivery & staging review',
    ]),
    'Web Application',
    'Hi ShristiCodex, I would like to discuss a Scope-First quote for a Web Application.',
    2,
  ],
  [
    'project',
    'ecommerce-solutions',
    'E-Commerce Solutions',
    'Custom project quote',
    'Typical scope: ₹30,000 – ₹85,000+',
    '',
    'Conversion-focused online storefronts built to showcase products cleanly and simplify order management.',
    JSON.stringify([
      'Storefront, collections & product detail pages',
      'Mobile-optimized cart & checkout experience',
      'Order, stock & customer management',
      'Payment & shipping workflow integration',
    ]),
    'E-Commerce Website',
    'Hi ShristiCodex, I would like a custom quote for an E-Commerce Solution.',
    3,
  ],
  [
    'care',
    'essential-care',
    'Essential Care',
    '₹7,999 / year',
    '~₹667/mo',
    '',
    'Reliable baseline care to keep your business website healthy, secure, and up to date.',
    JSON.stringify([
      'Up to 4 small content/image updates per year',
      'Quarterly uptime, SSL & broken-link checks',
      'Dependency & security monitoring',
      'Priority WhatsApp & email support',
    ]),
    'Essential Care (₹7,999/year)',
    'Hi ShristiCodex, I am interested in the Essential Care annual plan (₹7,999/year).',
    4,
  ],
  [
    'care',
    'business-care',
    'Business Care',
    '₹14,999 / year',
    '~₹1,250/mo',
    'RECOMMENDED',
    'For active businesses that update offers, pages, or seasonal content throughout the year.',
    JSON.stringify([
      'Up to 8 small updates per year',
      'Monthly website health & performance checks',
      'SEO metadata & enquiry form delivery verification',
      'Fast-track WhatsApp & email support',
    ]),
    'Business Care (₹14,999/year)',
    'Hi ShristiCodex, I would like to sign up for the Business Care plan (₹14,999/year).',
    5,
  ],
  [
    'care',
    'growth-ops-care',
    'Growth & Ops Care',
    '₹24,999 / year',
    '~₹2,083/mo',
    '',
    'Proactive care and bi-monthly audits for high-traffic e-commerce stores and custom web apps.',
    JSON.stringify([
      'Up to 12 small updates per year',
      'Bi-monthly speed, Core Web Vitals & funnel audit',
      'Priority turnaround on urgent fixes',
      'Dedicated WhatsApp support channel',
    ]),
    'Growth & Ops Care (₹24,999/year)',
    'Hi ShristiCodex, I am interested in the Growth & Ops Care plan (₹24,999/year).',
    6,
  ],
] as const;

const DEFAULT_SITES = [
  [
    'aurelle-cafe',
    'Aurelle Cafe',
    'Cafe & Hospitality',
    'https://aurelle-cafe.vercel.app/',
    'Warm editorial cafe storefront with interactive menu, signature specials, and table/order flow.',
    JSON.stringify(['Interactive Menu', 'Mobile-First UI', 'Brand Storytelling']),
    JSON.stringify([
      'Digital menu with category filters & chef specials',
      'Mobile-first table & takeaway enquiry flow',
      'Warm editorial layout built for local cafe discovery',
      'Direct WhatsApp ordering & reservation link',
    ]),
    1,
  ],
  [
    'vayra-fashion',
    'Vayra Fashion',
    'Fashion & E-Commerce',
    'https://vayrafashion.vercel.app/',
    'Modern apparel storefront with curated collections, product showcase, and clean shopping UX.',
    JSON.stringify(['Lookbook Hero', 'Collection Grid', 'Conversion UX']),
    JSON.stringify([
      'Curated lookbook & seasonal collection showcase',
      'Quick-browse product grid built for mobile shoppers',
      'Conversion-focused WhatsApp & order enquiry flow',
      'Lightweight pages optimized for smooth 4G browsing',
    ]),
    2,
  ],
  [
    'sip-crumb',
    'Sip & Crumb',
    'Bakery & Beverage',
    'https://sip-crumb-theta.vercel.app/',
    'Inviting bakery & coffee shop web experience crafted for local discovery and quick customer action.',
    JSON.stringify(['Menu Showcase', 'Responsive Layout', 'Fast Load']),
    JSON.stringify([
      'Artisan bakery & beverage menu highlight cards',
      'Clear store hours, location & custom order callouts',
      'Fast-loading layout for neighborhood Google searches',
      'Instant WhatsApp pre-order for cakes & hampers',
    ]),
    3,
  ],
  [
    'estate-india',
    'Estate India',
    'Real Estate & Property',
    'https://estate-india.vercel.app/',
    'High-trust real estate showcase with property search, featured listings, and instant enquiry flow.',
    JSON.stringify(['Property Listings', 'Filter Search', 'Lead Capture']),
    JSON.stringify([
      'Property search by location, budget & configuration',
      'High-trust featured project & amenity breakdowns',
      'Instant site-visit & callback lead capture forms',
      'Structured for builders & brokers to convert buyers',
    ]),
    4,
  ],
] as const;

let initialized = false;

export async function ensureAllTablesAndSeeds(db: D1LikeDatabase): Promise<void> {
  if (initialized) return;

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference_id TEXT NOT NULL UNIQUE,
        form_type TEXT NOT NULL CHECK (form_type IN ('quote', 'contact')),
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        business_name TEXT DEFAULT '',
        project_type TEXT DEFAULT '',
        budget TEXT DEFAULT '',
        timeline TEXT DEFAULT '',
        reference_url TEXT DEFAULT '',
        enquiry_type TEXT DEFAULT '',
        subject TEXT DEFAULT '',
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'won', 'closed')),
        notes TEXT DEFAULT '',
        client_ip TEXT DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS site_stats (
        stat_key TEXT PRIMARY KEY,
        stat_value INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS admin_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'owner',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS admin_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL CHECK (kind IN ('project', 'care')),
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        price_label TEXT NOT NULL,
        subtitle TEXT DEFAULT '',
        badge TEXT DEFAULT '',
        description TEXT NOT NULL,
        features_json TEXT NOT NULL DEFAULT '[]',
        plan_param TEXT DEFAULT '',
        whatsapp_text TEXT DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS showcase_sites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        live_url TEXT NOT NULL,
        tagline TEXT NOT NULL,
        highlights_json TEXT NOT NULL DEFAULT '[]',
        features_json TEXT NOT NULL DEFAULT '[]',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  // Safe migration for existing D1 databases created before features_json existed
  try {
    await db
      .prepare(`ALTER TABLE showcase_sites ADD COLUMN features_json TEXT NOT NULL DEFAULT '[]'`)
      .run();
  } catch {
    // Column already exists
  }

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        client_name TEXT NOT NULL,
        project_name TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
        client_ip TEXT DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS festival_themes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        banner_text TEXT NOT NULL,
        effect_type TEXT NOT NULL,
        accent_primary TEXT DEFAULT '#eab308',
        accent_secondary TEXT DEFAULT '#38bdf8',
        is_enabled INTEGER NOT NULL DEFAULT 1,
        is_forced INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS security_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high')),
        ip_address TEXT DEFAULT '',
        path TEXT DEFAULT '',
        details TEXT DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`
    )
    .run();

  // Seed 2027 festivals once if table is empty
  const festCount = await db
    .prepare(`SELECT COUNT(*) as total FROM festival_themes`)
    .first<{ total: number }>();
  if ((festCount?.total ?? 0) === 0) {
    for (const f of DEFAULT_FESTIVALS_2027) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO festival_themes
           (slug, name, start_date, end_date, banner_text, effect_type, accent_primary, accent_secondary, is_enabled, is_forced, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(...f)
        .run();
    }
  }

  // Seed default packages once if table is empty
  const pkgCount = await db
    .prepare(`SELECT COUNT(*) as total FROM packages`)
    .first<{ total: number }>();
  if ((pkgCount?.total ?? 0) === 0) {
    for (const p of DEFAULT_PACKAGES) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO packages
           (kind, slug, title, price_label, subtitle, badge, description, features_json, plan_param, whatsapp_text, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(...p)
        .run();
    }
  }

  // Seed default showcase sites once if table is empty
  const siteCount = await db
    .prepare(`SELECT COUNT(*) as total FROM showcase_sites`)
    .first<{ total: number }>();
  if ((siteCount?.total ?? 0) === 0) {
    for (const s of DEFAULT_SITES) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO showcase_sites
           (slug, title, category, live_url, tagline, highlights_json, features_json, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(...s)
        .run();
    }
  } else {
    // Backfill distinct default features for existing seeded sites if their features_json is empty
    for (const s of DEFAULT_SITES) {
      await db
        .prepare(
          `UPDATE showcase_sites SET features_json = ? WHERE slug = ? AND (features_json IS NULL OR features_json = '[]' OR features_json = '')`
        )
        .bind(s[6], s[0])
        .run();
    }
  }

  initialized = true;
}

export async function logSecurityEvent(
  db: D1LikeDatabase | undefined,
  eventType: string,
  severity: 'low' | 'medium' | 'high',
  ipAddress: string,
  path: string,
  details: string
): Promise<void> {
  if (!db) return;
  try {
    await ensureAllTablesAndSeeds(db);
    await db
      .prepare(
        `INSERT INTO security_events (event_type, severity, ip_address, path, details)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(
        eventType.slice(0, 60),
        severity,
        ipAddress.slice(0, 80),
        path.slice(0, 160),
        details.slice(0, 300)
      )
      .run();
  } catch {
    // Never break request flow if logging fails
  }
}
