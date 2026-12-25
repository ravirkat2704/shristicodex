import type { BackendEnv } from './types';

export const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://abacus.jasoncameron.dev https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; frame-src https://aurelle-cafe.vercel.app https://vayrafashion.vercel.app https://sip-crumb-theta.vercel.app https://estate-india.vercel.app https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      ...extraHeaders,
    },
  });
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

export function clean(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string, maxRequests = 5, windowMs = 60_000): boolean {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    rateBuckets.clear();
  }
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > maxRequests;
}

export function isAllowedOrigin(request: Request, env: BackendEnv): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    // Allow non-browser or same-origin requests without Origin only if Sec-Fetch-Site isn't cross-site
    const fetchSite = request.headers.get('sec-fetch-site');
    return !fetchSite || fetchSite === 'same-origin' || fetchSite === 'same-site' || fetchSite === 'none';
  }

  const reqOrigin = new URL(request.url).origin;
  if (origin === reqOrigin) return true;

  const extra = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return extra.includes(origin);
}

export async function readJsonBody<T>(
  request: Request,
  maxBytes = 32_768
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }

  const raw = await request.text();
  if (raw.length > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }

  try {
    return { ok: true, data: JSON.parse(raw) as T };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON payload.' };
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

export function verifyAdminAuth(
  request: Request,
  env: BackendEnv
): { ok: true } | { ok: false; status: number; error: string } {
  const secret = env.ADMIN_SECRET?.trim();
  if (!secret) {
    return {
      ok: false,
      status: 503,
      error: 'Admin API is disabled because ADMIN_SECRET is not configured.',
    };
  }

  const authHeader = request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing Bearer token.' };
  }

  const token = authHeader.slice(7).trim();
  if (!token || !timingSafeEqual(token, secret)) {
    return { ok: false, status: 401, error: 'Invalid admin credentials.' };
  }

  return { ok: true };
}

export async function verifyTurnstile(
  token: string,
  clientIp: string,
  secretKey?: string
): Promise<boolean> {
  if (!secretKey) return true;
  if (!token) return false;

  try {
    const formData = new URLSearchParams();
    formData.set('secret', secretKey);
    formData.set('response', token);
    if (clientIp && clientIp !== 'unknown') {
      formData.set('remoteip', clientIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
