import type { BackendEnv } from './types';
import { isRateLimited, jsonResponse } from './security';
import { ensureAllTablesAndSeeds } from './schemaInit';

export async function handleVisitsRequest(
  request: Request,
  clientIp: string,
  env: BackendEnv
): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ ok: true, count: null, source: 'unconfigured' });
  }

  await ensureAllTablesAndSeeds(env.DB);

  if (request.method === 'GET') {
    const row = await env.DB.prepare(
      `SELECT stat_value FROM site_stats WHERE stat_key = 'total_visits'`
    ).first<{ stat_value: number }>();
    return jsonResponse({ ok: true, count: Number(row?.stat_value ?? 0), source: 'd1' });
  }

  if (request.method === 'POST') {
    if (isRateLimited(`visit:${clientIp}`, 30, 60_000)) {
      const row = await env.DB.prepare(
        `SELECT stat_value FROM site_stats WHERE stat_key = 'total_visits'`
      ).first<{ stat_value: number }>();
      return jsonResponse({ ok: true, count: Number(row?.stat_value ?? 0), source: 'd1' });
    }

    await env.DB.prepare(
      `INSERT INTO site_stats (stat_key, stat_value, updated_at)
       VALUES ('total_visits', 1, datetime('now'))
       ON CONFLICT(stat_key) DO UPDATE SET
         stat_value = stat_value + 1,
         updated_at = datetime('now')`
    ).run();

    const row = await env.DB.prepare(
      `SELECT stat_value FROM site_stats WHERE stat_key = 'total_visits'`
    ).first<{ stat_value: number }>();

    return jsonResponse({ ok: true, count: Number(row?.stat_value ?? 0), source: 'd1' });
  }

  return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'GET, POST' });
}
