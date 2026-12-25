import type { AdminEnv, D1Database, LeadStatus } from './types';
import {
  authenticateWithCredentials,
  buildSessionCookie,
  createAdminSession,
  getAuthenticatedAdmin,
  getSessionCookie,
  sha256Hex,
} from './auth';

const VALID_STATUSES = new Set<LeadStatus>(['new', 'contacted', 'quoted', 'won', 'closed']);

const ADMIN_SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

function jsonRes(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      ...extraHeaders,
    },
  });
}

function clean(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateBuckets.size > 2000) rateBuckets.clear();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > maxRequests;
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    const fetchSite = request.headers.get('sec-fetch-site');
    return !fetchSite || fetchSite === 'same-origin' || fetchSite === 'none';
  }
  return origin === new URL(request.url).origin;
}

async function readJson<T>(request: Request, maxBytes = 16_384): Promise<T | null> {
  const cl = Number(request.headers.get('content-length') || '0');
  if (cl > maxBytes) return null;
  const text = await request.text();
  if (text.length > maxBytes) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

let schemaInitialized = false;

async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaInitialized) return;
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
  schemaInitialized = true;
}

export default {
  async fetch(request: Request, env: AdminEnv): Promise<Response> {
    try {
    const url = new URL(request.url);
    const clientIp =
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown';

    // Block all search engine crawlers from indexing the separate admin domain
    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: *\nDisallow: /\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    // CSRF protection for mutating API calls
    if (
      url.pathname.startsWith('/api/') &&
      (request.method === 'POST' || request.method === 'PATCH' || request.method === 'DELETE') &&
      !isSameOrigin(request)
    ) {
      return jsonRes({ ok: false, error: 'Origin not allowed.' }, 403);
    }

    if (url.pathname === '/api/health') {
      return jsonRes({
        ok: true,
        service: 'shristicodex-admin',
        dbConfigured: Boolean(env.DB),
      });
    }

    // POST /api/auth/login
    if (url.pathname === '/api/auth/login' && request.method === 'POST') {
      if (isRateLimited(`admin-login:${clientIp}`, 8, 15 * 60_000)) {
        return jsonRes(
          { ok: false, error: 'Too many login attempts. Please wait 15 minutes.' },
          429
        );
      }

      if (env.DB) {
        await ensureSchema(env.DB);
      }

      const body = await readJson<{ email?: string; password?: string }>(request, 4096);
      if (!body) {
        return jsonRes({ ok: false, error: 'Invalid request payload.' }, 400);
      }

      const authRes = await authenticateWithCredentials(
        clean(body.email, 160),
        clean(body.password, 256),
        env
      );
      if (!authRes.ok) {
        return jsonRes({ ok: false, error: authRes.error }, authRes.status);
      }

      const sessionToken = await createAdminSession(authRes.user.id, env);
      return jsonRes(
        { ok: true, user: authRes.user },
        200,
        { 'Set-Cookie': buildSessionCookie(sessionToken, url) }
      );
    }

    // POST /api/auth/logout
    if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
      const rawToken = getSessionCookie(request);
      if (rawToken && env.DB) {
        const tokenHash = await sha256Hex(rawToken);
        await env.DB.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`)
          .bind(tokenHash)
          .run();
      }
      return jsonRes(
        { ok: true },
        200,
        { 'Set-Cookie': buildSessionCookie('', url, 0) }
      );
    }

    // GET /api/auth/me
    if (url.pathname === '/api/auth/me' && request.method === 'GET') {
      if (env.DB) {
        await ensureSchema(env.DB);
      }
      const user = await getAuthenticatedAdmin(request, env);
      if (!user) {
        return jsonRes({ ok: false, error: 'Unauthorized' }, 401);
      }
      return jsonRes({ ok: true, user });
    }

    // Protected /api/admin/* endpoints
    if (url.pathname.startsWith('/api/admin/')) {
      if (isRateLimited(`admin-api:${clientIp}`, 60, 60_000)) {
        return jsonRes({ ok: false, error: 'Rate limit exceeded.' }, 429);
      }

      const user = await getAuthenticatedAdmin(request, env);
      if (!user) {
        return jsonRes({ ok: false, error: 'Session expired. Please sign in again.' }, 401);
      }

      if (!env.DB) {
        return jsonRes({ ok: false, error: 'D1 database (DB binding) is not configured yet.' }, 503);
      }

      // GET /api/admin/stats
      if (url.pathname === '/api/admin/stats' && request.method === 'GET') {
        const countsRes = await env.DB.prepare(
          `SELECT status, COUNT(*) as count FROM leads GROUP BY status`
        ).all<{ status: string; count: number }>();
        const visitsRow = await env.DB.prepare(
          `SELECT stat_value FROM site_stats WHERE stat_key = 'total_visits'`
        ).first<{ stat_value: number }>();

        const byStatus: Record<string, number> = {
          new: 0,
          contacted: 0,
          quoted: 0,
          won: 0,
          closed: 0,
        };
        let totalLeads = 0;
        for (const row of countsRes.results) {
          byStatus[row.status] = Number(row.count || 0);
          totalLeads += Number(row.count || 0);
        }

        return jsonRes({
          ok: true,
          totalLeads,
          byStatus,
          totalVisits: Number(visitsRow?.stat_value ?? 0),
        });
      }

      // GET /api/admin/leads
      if (url.pathname === '/api/admin/leads' && request.method === 'GET') {
        const statusFilter = clean(url.searchParams.get('status') || '', 20);
        const search = clean(url.searchParams.get('q') || '', 80);
        const limitRaw = Number(url.searchParams.get('limit') || '50');
        const limit = Number.isFinite(limitRaw)
          ? Math.min(Math.max(1, Math.trunc(limitRaw)), 200)
          : 50;

        const whereParts: string[] = [];
        const bindings: unknown[] = [];

        if (statusFilter && VALID_STATUSES.has(statusFilter as LeadStatus)) {
          whereParts.push('status = ?');
          bindings.push(statusFilter);
        }

        if (search) {
          const like = `%${search}%`;
          whereParts.push(
            '(name LIKE ? OR email LIKE ? OR phone LIKE ? OR business_name LIKE ? OR reference_id LIKE ?)'
          );
          bindings.push(like, like, like, like, like);
        }

        const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
        const sql = `SELECT id, reference_id, form_type, name, email, phone, business_name, project_type, budget, timeline, reference_url, enquiry_type, subject, message, status, notes, created_at, updated_at FROM leads ${whereSql} ORDER BY datetime(created_at) DESC, id DESC LIMIT ?`;
        bindings.push(limit);

        const rows = await env.DB.prepare(sql).bind(...bindings).all();
        return jsonRes({ ok: true, leads: rows.results });
      }

      // PATCH / DELETE /api/admin/leads/:id
      const match = url.pathname.match(/^\/api\/admin\/leads\/(\d+)$/);
      if (match) {
        const leadId = Number(match[1]);

        if (request.method === 'PATCH') {
          const body = await readJson<{ status?: string; notes?: string }>(request, 16_384);
          if (!body) {
            return jsonRes({ ok: false, error: 'Invalid JSON payload.' }, 400);
          }

          const updates: string[] = [];
          const bindings: unknown[] = [];

          if (body.status !== undefined) {
            const nextStatus = clean(body.status, 20) as LeadStatus;
            if (!VALID_STATUSES.has(nextStatus)) {
              return jsonRes({ ok: false, error: 'Invalid status.' }, 400);
            }
            updates.push('status = ?');
            bindings.push(nextStatus);
          }

          if (body.notes !== undefined) {
            updates.push('notes = ?');
            bindings.push(clean(body.notes, 2000));
          }

          if (updates.length === 0) {
            return jsonRes({ ok: false, error: 'No fields to update.' }, 400);
          }

          updates.push("updated_at = datetime('now')");
          bindings.push(leadId);

          await env.DB.prepare(`UPDATE leads SET ${updates.join(', ')} WHERE id = ?`)
            .bind(...bindings)
            .run();

          const updated = await env.DB.prepare(
            `SELECT id, reference_id, status, notes, updated_at FROM leads WHERE id = ?`
          )
            .bind(leadId)
            .first();

          if (!updated) return jsonRes({ ok: false, error: 'Lead not found.' }, 404);
          return jsonRes({ ok: true, lead: updated });
        }

        if (request.method === 'DELETE') {
          const existing = await env.DB.prepare(`SELECT id FROM leads WHERE id = ?`)
            .bind(leadId)
            .first();
          if (!existing) return jsonRes({ ok: false, error: 'Lead not found.' }, 404);
          await env.DB.prepare(`DELETE FROM leads WHERE id = ?`).bind(leadId).run();
          return jsonRes({ ok: true, deletedId: leadId });
        }
      }

      return jsonRes({ ok: false, error: 'Admin endpoint not found.' }, 404);
    }

    // Serve standalone admin frontend assets
    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    for (const [k, v] of Object.entries(ADMIN_SECURITY_HEADERS)) {
      headers.set(k, v);
    }

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
    } catch (err) {
      console.error('Admin worker error:', err);
      const message = err instanceof Error ? err.message : 'Internal server error';
      return jsonRes({ ok: false, error: `Server error: ${message}` }, 500);
    }
  },
};
