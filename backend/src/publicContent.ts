import type { BackendEnv } from './types';
import { clean, isRateLimited, jsonResponse, readJsonBody } from './security';
import { ensureAllTablesAndSeeds, logSecurityEvent } from './schemaInit';

function getTodayIstDate(): string {
  const istMs = Date.now() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

export async function handlePublicConfig(env: BackendEnv): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({
      ok: true,
      dbConfigured: false,
      packages: [],
      sites: [],
      activeFestival: null,
      reviews: [],
      reviewStats: { average: 0, total: 0 },
    });
  }

  await ensureAllTablesAndSeeds(env.DB);
  const todayIst = getTodayIstDate();

  const [packagesRes, sitesRes, forcedFest, datedFest, reviewsRes, statsRow] = await Promise.all([
    env.DB.prepare(
      `SELECT id, kind, slug, title, price_label, subtitle, badge, description, features_json, plan_param, whatsapp_text, sort_order
       FROM packages WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
    ).all(),
    env.DB.prepare(
      `SELECT id, slug, title, category, live_url, tagline, highlights_json, features_json, sort_order
       FROM showcase_sites WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`
    ).all(),
    env.DB.prepare(
      `SELECT id, slug, name, start_date, end_date, banner_text, effect_type, accent_primary, accent_secondary
       FROM festival_themes WHERE is_forced = 1 ORDER BY sort_order ASC LIMIT 1`
    ).first(),
    env.DB.prepare(
      `SELECT id, slug, name, start_date, end_date, banner_text, effect_type, accent_primary, accent_secondary
       FROM festival_themes WHERE is_enabled = 1 AND start_date <= ? AND end_date >= ?
       ORDER BY sort_order ASC LIMIT 1`
    )
      .bind(todayIst, todayIst)
      .first(),
    env.DB.prepare(
      `SELECT id, client_name, project_name, rating, message, created_at
       FROM reviews WHERE status = 'approved' ORDER BY datetime(created_at) DESC, id DESC LIMIT 30`
    ).all(),
    env.DB.prepare(
      `SELECT COUNT(*) as total, COALESCE(AVG(rating), 0) as average FROM reviews WHERE status = 'approved'`
    ).first<{ total: number; average: number }>(),
  ]);

  return jsonResponse({
    ok: true,
    dbConfigured: true,
    packages: packagesRes.results,
    sites: sitesRes.results,
    activeFestival: forcedFest || datedFest || null,
    reviews: reviewsRes.results,
    reviewStats: {
      total: Number(statsRow?.total ?? 0),
      average: Number(Number(statsRow?.average ?? 0).toFixed(1)),
    },
  });
}

export async function handleSubmitReview(
  request: Request,
  clientIp: string,
  env: BackendEnv
): Promise<Response> {
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database is not configured yet.' }, 503);
  }

  if (isRateLimited(`review:${clientIp}`, 4, 10 * 60_000)) {
    await logSecurityEvent(env.DB, 'rate_limit', 'medium', clientIp, '/api/reviews', 'Exceeded review rate limit');
    return jsonResponse(
      { ok: false, error: 'Too many review submissions. Please try again later.' },
      429
    );
  }

  const parsed = await readJsonBody<{
    clientName?: string;
    projectName?: string;
    rating?: number;
    message?: string;
    website?: string;
  }>(request, 8192);

  if (!parsed.ok) {
    return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  }

  if (clean(parsed.data.website, 100).length > 0) {
    await logSecurityEvent(env.DB, 'honeypot_bot', 'low', clientIp, '/api/reviews', 'Bot filled review honeypot');
    return jsonResponse({ ok: true, message: 'Thank you for your review!' });
  }

  const clientName = clean(parsed.data.clientName, 100);
  const projectName = clean(parsed.data.projectName, 120);
  const message = clean(parsed.data.message, 1000);
  const rating = Math.trunc(Number(parsed.data.rating || 0));

  if (!clientName || !projectName || !message) {
    return jsonResponse(
      { ok: false, error: 'Client name, project name, and review message are required.' },
      400
    );
  }

  if (rating < 1 || rating > 5) {
    return jsonResponse({ ok: false, error: 'Rating must be between 1 and 5 stars.' }, 400);
  }

  await ensureAllTablesAndSeeds(env.DB);
  await env.DB.prepare(
    `INSERT INTO reviews (client_name, project_name, rating, message, status, client_ip)
     VALUES (?, ?, ?, ?, 'pending', ?)`
  )
    .bind(clientName, projectName, rating, message, clientIp)
    .run();

  return jsonResponse({
    ok: true,
    message: 'Thank you! Your review has been submitted and will appear after admin approval.',
  });
}
