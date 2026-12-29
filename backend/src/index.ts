import type { BackendEnv } from './types';
import {
  SECURITY_HEADERS,
  getClientIp,
  isAllowedOrigin,
  jsonResponse,
  readJsonBody,
} from './security';
import { processEnquiry, type EnquiryPayload } from './enquiry';
import { handlePublicConfig, handleSubmitReview } from './publicContent';
import { logSecurityEvent } from './schemaInit';
import { handleVisitsRequest } from './visits';

function getAdminCorsOrigin(request: Request, env: BackendEnv): string | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  const extra = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    origin === 'https://shristicodex-admin.shristicodexpvt.workers.dev' ||
    extra.includes(origin) ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    return origin;
  }
  return null;
}

export default {
  async fetch(request: Request, env: BackendEnv): Promise<Response> {
    const url = new URL(request.url);
    const clientIp = getClientIp(request);
    const corsOrigin = getAdminCorsOrigin(request, env);

    if (request.method === 'OPTIONS' && corsOrigin) {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': corsOrigin,
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    // Health check endpoint
    if (url.pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'shristicodex-backend',
          dbConfigured: Boolean(env.DB),
          emailConfigured: Boolean(env.RESEND_API_KEY),
          turnstileConfigured: Boolean(env.TURNSTILE_SECRET_KEY),
        },
        200,
        corsOrigin ? { 'Access-Control-Allow-Origin': corsOrigin, Vary: 'Origin' } : {}
      );
    }

    // Enforce origin check on state-changing API requests (CSRF protection)
    if (
      url.pathname.startsWith('/api/') &&
      (request.method === 'POST' || request.method === 'PATCH' || request.method === 'DELETE') &&
      !isAllowedOrigin(request, env)
    ) {
      await logSecurityEvent(
        env.DB,
        'csrf_blocked',
        'high',
        clientIp,
        url.pathname,
        `Blocked cross-origin ${request.method} from ${request.headers.get('origin') || 'unknown'}`
      );
      return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403);
    }

    // Contact & Quote enquiry endpoint
    if (url.pathname === '/api/enquiry') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
      }
      const parsed = await readJsonBody<EnquiryPayload>(request, 32_768);
      if (!parsed.ok) {
        return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
      }
      const result = await processEnquiry(parsed.data, clientIp, env);
      return jsonResponse(result.body, result.status);
    }

    // Public dynamic config (packages, sites, active festival, approved reviews)
    if (url.pathname === '/api/public/config' && request.method === 'GET') {
      const res = await handlePublicConfig(env);
      if (corsOrigin) {
        const h = new Headers(res.headers);
        h.set('Access-Control-Allow-Origin', corsOrigin);
        h.set('Vary', 'Origin');
        return new Response(res.body, { status: res.status, headers: h });
      }
      return res;
    }

    // Public client review submission (saved as pending for admin approval)
    if (url.pathname === '/api/reviews' && request.method === 'POST') {
      return handleSubmitReview(request, clientIp, env);
    }

    // D1-backed visitor counter endpoint
    if (url.pathname === '/api/visits') {
      return handleVisitsRequest(request, clientIp, env);
    }

    // Never fall through unknown /api/* paths to the SPA HTML fallback
    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'API endpoint not found.' }, 404);
    }

    // Serve static frontend assets + SPA fallback
    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      headers.set(k, v);
    }
    if (corsOrigin && request.method === 'GET') {
      headers.set('Access-Control-Allow-Origin', corsOrigin);
      headers.set('Vary', 'Origin');
    }

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
