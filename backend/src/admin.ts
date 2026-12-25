import type { BackendEnv, LeadStatus } from './types';
import { clean, isRateLimited, jsonResponse, readJsonBody, verifyAdminAuth } from './security';

const VALID_STATUSES = new Set<LeadStatus>(['new', 'contacted', 'quoted', 'won', 'closed']);

export async function handleAdminRequest(
  request: Request,
  url: URL,
  clientIp: string,
  env: BackendEnv
): Promise<Response> {
  if (isRateLimited(`admin:${clientIp}`, 40, 60_000)) {
    return jsonResponse({ ok: false, error: 'Too many admin requests. Slow down.' }, 429);
  }

  const auth = verifyAdminAuth(request, env);
  if (!auth.ok) {
    return jsonResponse({ ok: false, error: auth.error }, auth.status);
  }

  if (!env.DB) {
    return jsonResponse(
      { ok: false, error: 'D1 database (DB binding) is not configured yet.' },
      503
    );
  }

  const path = url.pathname;

  // GET /api/admin/stats
  if (path === '/api/admin/stats' && request.method === 'GET') {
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

    return jsonResponse({
      ok: true,
      totalLeads,
      byStatus,
      totalVisits: Number(visitsRow?.stat_value ?? 0),
    });
  }

  // GET /api/admin/leads
  if (path === '/api/admin/leads' && request.method === 'GET') {
    const statusFilter = clean(url.searchParams.get('status') || '', 20);
    const search = clean(url.searchParams.get('q') || '', 80);
    const limitRaw = Number(url.searchParams.get('limit') || '50');
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(1, Math.trunc(limitRaw)), 200) : 50;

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
    return jsonResponse({ ok: true, leads: rows.results });
  }

  // PATCH or DELETE /api/admin/leads/:id
  const match = path.match(/^\/api\/admin\/leads\/(\d+)$/);
  if (match) {
    const leadId = Number(match[1]);

    if (request.method === 'PATCH') {
      const body = await readJsonBody<{ status?: string; notes?: string }>(request, 16_384);
      if (!body.ok) {
        return jsonResponse({ ok: false, error: body.error }, body.status);
      }

      const updates: string[] = [];
      const bindings: unknown[] = [];

      if (body.data.status !== undefined) {
        const nextStatus = clean(body.data.status, 20) as LeadStatus;
        if (!VALID_STATUSES.has(nextStatus)) {
          return jsonResponse({ ok: false, error: 'Invalid lead status.' }, 400);
        }
        updates.push('status = ?');
        bindings.push(nextStatus);
      }

      if (body.data.notes !== undefined) {
        updates.push('notes = ?');
        bindings.push(clean(body.data.notes, 2000));
      }

      if (updates.length === 0) {
        return jsonResponse({ ok: false, error: 'No fields to update.' }, 400);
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

      if (!updated) {
        return jsonResponse({ ok: false, error: 'Lead not found.' }, 404);
      }
      return jsonResponse({ ok: true, lead: updated });
    }

    if (request.method === 'DELETE') {
      const existing = await env.DB.prepare(`SELECT id FROM leads WHERE id = ?`).bind(leadId).first();
      if (!existing) {
        return jsonResponse({ ok: false, error: 'Lead not found.' }, 404);
      }
      await env.DB.prepare(`DELETE FROM leads WHERE id = ?`).bind(leadId).run();
      return jsonResponse({ ok: true, deletedId: leadId });
    }

    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405, {
      Allow: 'PATCH, DELETE',
    });
  }

  return jsonResponse({ ok: false, error: 'Admin endpoint not found.' }, 404);
}
