import type { AdminEnv } from './types';

export const PUBLIC_TARGETS = [
  { label: 'Home Page', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'Work & Process', path: '/work' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'About', path: '/about' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Get Quote', path: '/quote' },
  { label: 'Contact', path: '/contact' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms', path: '/terms' },
  { label: 'Backend API (/api/health)', path: '/api/health' },
  { label: 'Public Config (/api/public/config)', path: '/api/public/config' },
  { label: 'Sitemap (sitemap.xml)', path: '/sitemap.xml' },
  { label: 'Robots (robots.txt)', path: '/robots.txt' },
] as const;

export async function handleSiteHealthCheck(
  env: AdminEnv,
  jsonRes: (body: unknown, status?: number) => Response
): Promise<Response> {
  const baseUrl = (env.PUBLIC_SITE_URL || 'https://shristicodex.shristicodexpvt.workers.dev').replace(
    /\/+$/,
    ''
  );

  let blocked24h = 0;
  let blocked7d = 0;
  let recentEvents: Record<string, unknown>[] = [];
  let byType: Record<string, number> = {};

  if (env.DB) {
    const [count24h, count7d, typeRows, eventsRows] = await Promise.all([
      env.DB.prepare(
        `SELECT COUNT(*) as total FROM security_events WHERE datetime(created_at) >= datetime('now', '-1 day')`
      ).first<{ total: number }>(),
      env.DB.prepare(
        `SELECT COUNT(*) as total FROM security_events WHERE datetime(created_at) >= datetime('now', '-7 days')`
      ).first<{ total: number }>(),
      env.DB.prepare(
        `SELECT event_type, COUNT(*) as count FROM security_events WHERE datetime(created_at) >= datetime('now', '-7 days') GROUP BY event_type`
      ).all<{ event_type: string; count: number }>(),
      env.DB.prepare(
        `SELECT id, event_type, severity, ip_address, path, details, created_at
         FROM security_events ORDER BY datetime(created_at) DESC, id DESC LIMIT 25`
      ).all(),
    ]);

    blocked24h = Number(count24h?.total ?? 0);
    blocked7d = Number(count7d?.total ?? 0);
    recentEvents = eventsRows.results;
    byType = {};
    for (const r of typeRows.results) {
      byType[r.event_type] = Number(r.count || 0);
    }
  }

  const threatLevel =
    blocked24h >= 20 ? 'High Alert' : blocked24h >= 5 ? 'Elevated' : 'Normal';

  return jsonRes({
    ok: true,
    checkedAt: new Date().toISOString(),
    baseUrl,
    targets: PUBLIC_TARGETS,
    security: {
      threatLevel,
      blocked24h,
      blocked7d,
      byType,
      recentEvents,
    },
  });
}
