import type { AdminEnv } from './types';

function clean(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
}

export async function handleCmsAdminRoute(
  request: Request,
  url: URL,
  env: AdminEnv,
  jsonRes: (body: unknown, status?: number) => Response,
  readJson: <T>(req: Request, maxBytes?: number) => Promise<T | null>
): Promise<Response | null> {
  if (!env.DB) return null;
  const path = url.pathname;

  // --- PACKAGES ---
  if (path === '/api/admin/packages') {
    if (request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT * FROM packages ORDER BY sort_order ASC, id ASC`
      ).all();
      return jsonRes({ ok: true, packages: rows.results });
    }
    if (request.method === 'POST') {
      const body = await readJson<{
        kind?: string;
        title?: string;
        priceLabel?: string;
        subtitle?: string;
        badge?: string;
        description?: string;
        features?: string[];
        planParam?: string;
        whatsappText?: string;
        sortOrder?: number;
        isActive?: boolean;
      }>(request);
      if (!body) return jsonRes({ ok: false, error: 'Invalid JSON.' }, 400);

      const kind = body.kind === 'care' ? 'care' : 'project';
      const title = clean(body.title, 120);
      const priceLabel = clean(body.priceLabel, 80);
      const description = clean(body.description, 500);
      if (!title || !priceLabel || !description) {
        return jsonRes({ ok: false, error: 'Title, price label, and description are required.' }, 400);
      }

      const slug = `${slugify(title)}-${Date.now().toString(36).slice(-4)}`;
      const features = Array.isArray(body.features)
        ? body.features.map((f) => clean(f, 180)).filter(Boolean)
        : [];

      await env.DB.prepare(
        `INSERT INTO packages (kind, slug, title, price_label, subtitle, badge, description, features_json, plan_param, whatsapp_text, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          kind,
          slug,
          title,
          priceLabel,
          clean(body.subtitle, 140),
          clean(body.badge, 40),
          description,
          JSON.stringify(features),
          clean(body.planParam, 120) || title,
          clean(body.whatsappText, 300) || `Hi ShristiCodex, I am interested in ${title}.`,
          Number(body.sortOrder ?? 10),
          body.isActive === false ? 0 : 1
        )
        .run();

      return jsonRes({ ok: true });
    }
  }

  const pkgMatch = path.match(/^\/api\/admin\/packages\/(\d+)$/);
  if (pkgMatch) {
    const id = Number(pkgMatch[1]);
    if (request.method === 'PATCH') {
      const body = await readJson<Record<string, unknown>>(request);
      if (!body) return jsonRes({ ok: false, error: 'Invalid JSON.' }, 400);

      const existing = await env.DB.prepare(`SELECT id FROM packages WHERE id = ?`).bind(id).first();
      if (!existing) return jsonRes({ ok: false, error: 'Package not found.' }, 404);

      const updates: string[] = [];
      const bindings: unknown[] = [];
      if (body.kind === 'project' || body.kind === 'care') {
        updates.push('kind = ?');
        bindings.push(body.kind);
      }
      if (typeof body.title === 'string') {
        const val = clean(body.title, 120);
        if (!val) return jsonRes({ ok: false, error: 'Package title cannot be empty.' }, 400);
        updates.push('title = ?');
        bindings.push(val);
      }
      if (typeof body.priceLabel === 'string') {
        const val = clean(body.priceLabel, 80);
        if (!val) return jsonRes({ ok: false, error: 'Price label cannot be empty.' }, 400);
        updates.push('price_label = ?');
        bindings.push(val);
      }
      if (typeof body.subtitle === 'string') {
        updates.push('subtitle = ?');
        bindings.push(clean(body.subtitle, 140));
      }
      if (typeof body.badge === 'string') {
        updates.push('badge = ?');
        bindings.push(clean(body.badge, 40));
      }
      if (typeof body.description === 'string') {
        const val = clean(body.description, 500);
        if (!val) return jsonRes({ ok: false, error: 'Description cannot be empty.' }, 400);
        updates.push('description = ?');
        bindings.push(val);
      }
      if (Array.isArray(body.features)) {
        updates.push('features_json = ?');
        bindings.push(JSON.stringify(body.features.map((f) => clean(f, 180)).filter(Boolean)));
      }
      if (typeof body.isActive === 'boolean') {
        updates.push('is_active = ?');
        bindings.push(body.isActive ? 1 : 0);
      }
      if (typeof body.sortOrder === 'number') {
        updates.push('sort_order = ?');
        bindings.push(Math.trunc(body.sortOrder));
      }
      if (updates.length === 0) return jsonRes({ ok: false, error: 'Nothing to update.' }, 400);
      bindings.push(id);
      await env.DB.prepare(`UPDATE packages SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...bindings)
        .run();
      return jsonRes({ ok: true });
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare(`DELETE FROM packages WHERE id = ?`).bind(id).run();
      return jsonRes({ ok: true });
    }
  }

  // --- SHOWCASE SITES ---
  if (path === '/api/admin/sites') {
    if (request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT * FROM showcase_sites ORDER BY sort_order ASC, id ASC`
      ).all();
      return jsonRes({ ok: true, sites: rows.results });
    }
    if (request.method === 'POST') {
      const body = await readJson<{
        title?: string;
        category?: string;
        liveUrl?: string;
        tagline?: string;
        highlights?: string[];
        features?: string[];
        sortOrder?: number;
      }>(request);
      if (!body) return jsonRes({ ok: false, error: 'Invalid JSON.' }, 400);

      const title = clean(body.title, 100);
      const category = clean(body.category, 80);
      const liveUrl = clean(body.liveUrl, 300);
      const tagline = clean(body.tagline, 300);
      if (!title || !category || !liveUrl || !liveUrl.startsWith('https://')) {
        return jsonRes(
          { ok: false, error: 'Title, category, and an https:// live URL are required.' },
          400
        );
      }

      const slug = `${slugify(title)}-${Date.now().toString(36).slice(-4)}`;
      const highlights = Array.isArray(body.highlights)
        ? body.highlights.map((h) => clean(h, 60)).filter(Boolean)
        : [];
      const features = Array.isArray(body.features)
        ? body.features.map((f) => clean(f, 200)).filter(Boolean)
        : [];

      await env.DB.prepare(
        `INSERT INTO showcase_sites (slug, title, category, live_url, tagline, highlights_json, features_json, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
        .bind(
          slug,
          title,
          category,
          liveUrl,
          tagline || `${title} — ${category}`,
          JSON.stringify(highlights),
          JSON.stringify(features),
          Number(body.sortOrder ?? 10)
        )
        .run();

      return jsonRes({ ok: true });
    }
  }

  const siteMatch = path.match(/^\/api\/admin\/sites\/(\d+)$/);
  if (siteMatch) {
    const id = Number(siteMatch[1]);
    if (request.method === 'PATCH') {
      const body = await readJson<Record<string, unknown>>(request);
      if (!body) return jsonRes({ ok: false, error: 'Invalid JSON.' }, 400);

      const existing = await env.DB.prepare(`SELECT id FROM showcase_sites WHERE id = ?`)
        .bind(id)
        .first();
      if (!existing) return jsonRes({ ok: false, error: 'Website not found.' }, 404);

      const updates: string[] = [];
      const bindings: unknown[] = [];
      if (typeof body.title === 'string') {
        const val = clean(body.title, 100);
        if (!val) return jsonRes({ ok: false, error: 'Website title cannot be empty.' }, 400);
        updates.push('title = ?');
        bindings.push(val);
      }
      if (typeof body.category === 'string') {
        const val = clean(body.category, 80);
        if (!val) return jsonRes({ ok: false, error: 'Category cannot be empty.' }, 400);
        updates.push('category = ?');
        bindings.push(val);
      }
      if (typeof body.liveUrl === 'string') {
        const val = clean(body.liveUrl, 300);
        if (!val.startsWith('https://')) {
          return jsonRes({ ok: false, error: 'Live URL must start with https://.' }, 400);
        }
        updates.push('live_url = ?');
        bindings.push(val);
      }
      if (typeof body.tagline === 'string') {
        const val = clean(body.tagline, 300);
        if (!val) return jsonRes({ ok: false, error: 'Tagline cannot be empty.' }, 400);
        updates.push('tagline = ?');
        bindings.push(val);
      }
      if (Array.isArray(body.highlights)) {
        updates.push('highlights_json = ?');
        bindings.push(JSON.stringify(body.highlights.map((h) => clean(h, 60)).filter(Boolean)));
      }
      if (Array.isArray(body.features)) {
        updates.push('features_json = ?');
        bindings.push(JSON.stringify(body.features.map((f) => clean(f, 200)).filter(Boolean)));
      }
      if (typeof body.isActive === 'boolean') {
        updates.push('is_active = ?');
        bindings.push(body.isActive ? 1 : 0);
      }
      if (updates.length === 0) return jsonRes({ ok: false, error: 'Nothing to update.' }, 400);
      bindings.push(id);
      await env.DB.prepare(`UPDATE showcase_sites SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...bindings)
        .run();
      return jsonRes({ ok: true });
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare(`DELETE FROM showcase_sites WHERE id = ?`).bind(id).run();
      return jsonRes({ ok: true });
    }
  }

  // --- FESTIVAL THEMES ---
  if (path === '/api/admin/festivals') {
    if (request.method === 'GET') {
      const rows = await env.DB.prepare(
        `SELECT * FROM festival_themes ORDER BY sort_order ASC, start_date ASC`
      ).all();
      return jsonRes({ ok: true, festivals: rows.results });
    }
    if (request.method === 'POST') {
      const body = await readJson<{
        name?: string;
        startDate?: string;
        endDate?: string;
        bannerText?: string;
        effectType?: string;
        accentPrimary?: string;
        accentSecondary?: string;
      }>(request);
      if (!body) return jsonRes({ ok: false, error: 'Invalid JSON.' }, 400);

      const name = clean(body.name, 100);
      const startDate = clean(body.startDate, 10);
      const endDate = clean(body.endDate, 10);
      const bannerText = clean(body.bannerText, 200);
      const effectType = clean(body.effectType, 30) || 'diwali';
      if (!name || !startDate || !endDate || !bannerText) {
        return jsonRes({ ok: false, error: 'Name, start/end dates, and banner text required.' }, 400);
      }
      const slug = `${slugify(name)}-${Date.now().toString(36).slice(-4)}`;
      await env.DB.prepare(
        `INSERT INTO festival_themes (slug, name, start_date, end_date, banner_text, effect_type, accent_primary, accent_secondary, is_enabled, is_forced, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 50)`
      )
        .bind(
          slug,
          name,
          startDate,
          endDate,
          bannerText,
          effectType,
          clean(body.accentPrimary, 20) || '#eab308',
          clean(body.accentSecondary, 20) || '#38bdf8'
        )
        .run();
      return jsonRes({ ok: true });
    }
  }

  const festMatch = path.match(/^\/api\/admin\/festivals\/(\d+)$/);
  if (festMatch) {
    const id = Number(festMatch[1]);
    if (request.method === 'PATCH') {
      const body = await readJson<Record<string, unknown>>(request);
      if (!body) return jsonRes({ ok: false, error: 'Invalid JSON.' }, 400);

      const existing = await env.DB.prepare(`SELECT id FROM festival_themes WHERE id = ?`)
        .bind(id)
        .first();
      if (!existing) return jsonRes({ ok: false, error: 'Festival not found.' }, 404);

      const updates: string[] = [];
      const bindings: unknown[] = [];
      if (typeof body.name === 'string') {
        const val = clean(body.name, 100);
        if (!val) return jsonRes({ ok: false, error: 'Festival name cannot be empty.' }, 400);
        updates.push('name = ?');
        bindings.push(val);
      }
      if (typeof body.startDate === 'string') {
        const val = clean(body.startDate, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
          return jsonRes({ ok: false, error: 'Invalid start date format (YYYY-MM-DD).' }, 400);
        }
        updates.push('start_date = ?');
        bindings.push(val);
      }
      if (typeof body.endDate === 'string') {
        const val = clean(body.endDate, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
          return jsonRes({ ok: false, error: 'Invalid end date format (YYYY-MM-DD).' }, 400);
        }
        updates.push('end_date = ?');
        bindings.push(val);
      }
      if (typeof body.bannerText === 'string') {
        const val = clean(body.bannerText, 200);
        if (!val) return jsonRes({ ok: false, error: 'Banner text cannot be empty.' }, 400);
        updates.push('banner_text = ?');
        bindings.push(val);
      }
      if (typeof body.effectType === 'string') {
        updates.push('effect_type = ?');
        bindings.push(clean(body.effectType, 30) || 'none');
      }
      if (typeof body.accentPrimary === 'string') {
        updates.push('accent_primary = ?');
        bindings.push(clean(body.accentPrimary, 20) || '#eab308');
      }
      if (typeof body.accentSecondary === 'string') {
        updates.push('accent_secondary = ?');
        bindings.push(clean(body.accentSecondary, 20) || '#38bdf8');
      }
      if (typeof body.isEnabled === 'boolean') {
        updates.push('is_enabled = ?');
        bindings.push(body.isEnabled ? 1 : 0);
      }
      if (typeof body.isForced === 'boolean') {
        if (body.isForced === true) {
          await env.DB.prepare(`UPDATE festival_themes SET is_forced = 0`).run();
        }
        updates.push('is_forced = ?');
        bindings.push(body.isForced ? 1 : 0);
      }
      if (updates.length === 0) return jsonRes({ ok: false, error: 'Nothing to update.' }, 400);
      bindings.push(id);
      await env.DB.prepare(`UPDATE festival_themes SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...bindings)
        .run();
      return jsonRes({ ok: true });
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare(`DELETE FROM festival_themes WHERE id = ?`).bind(id).run();
      return jsonRes({ ok: true });
    }
  }

  // --- REVIEWS MODERATION ---
  if (path === '/api/admin/reviews' && request.method === 'GET') {
    const rows = await env.DB.prepare(
      `SELECT id, client_name, project_name, rating, message, status, created_at
       FROM reviews ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, datetime(created_at) DESC`
    ).all();
    return jsonRes({ ok: true, reviews: rows.results });
  }

  const revMatch = path.match(/^\/api\/admin\/reviews\/(\d+)$/);
  if (revMatch) {
    const id = Number(revMatch[1]);
    if (request.method === 'PATCH') {
      const body = await readJson<{ status?: string }>(request);
      const status = body?.status;
      if (status !== 'approved' && status !== 'rejected' && status !== 'pending') {
        return jsonRes({ ok: false, error: 'Invalid review status.' }, 400);
      }
      await env.DB.prepare(`UPDATE reviews SET status = ? WHERE id = ?`).bind(status, id).run();
      return jsonRes({ ok: true });
    }
    if (request.method === 'DELETE') {
      await env.DB.prepare(`DELETE FROM reviews WHERE id = ?`).bind(id).run();
      return jsonRes({ ok: true });
    }
  }

  return null;
}
