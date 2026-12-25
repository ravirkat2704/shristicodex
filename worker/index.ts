import { processEnquiry, type EnquiryEnv, type EnquiryPayload } from '../api/_enquiryHandler';

interface AssetsBinding {
  fetch: (request: Request) => Promise<Response>;
}

interface WorkerEnv extends EnquiryEnv {
  ASSETS: AssetsBinding;
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://abacus.jasoncameron.dev https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; frame-src https://aurelle-cafe.vercel.app https://vayrafashion.vercel.app https://sip-crumb-theta.vercel.app https://estate-india.vercel.app; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/enquiry') {
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', Allow: 'POST' },
        });
      }

      const clientIp =
        request.headers.get('cf-connecting-ip') ||
        request.headers.get('x-forwarded-for') ||
        'unknown';

      let payload: EnquiryPayload = {};
      try {
        payload = (await request.json()) as EnquiryPayload;
      } catch {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const result = await processEnquiry(payload, clientIp, env);
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const assetRes = await env.ASSETS.fetch(request);
    const headers = new Headers(assetRes.headers);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      headers.set(k, v);
    }

    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers,
    });
  },
};
