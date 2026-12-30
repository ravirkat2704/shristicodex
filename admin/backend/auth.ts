import type { AdminEnv, AdminUser } from './types';

export const SESSION_COOKIE_NAME = 'sc_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  const len = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < len; i += 1) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return toHex(new Uint8Array(digest));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2$${toHex(salt)}$${toHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'pbkdf2') return false;
  const salt = fromHex(parts[1]);
  const expectedHex = parts[2];

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    key,
    256
  );
  return timingSafeEqualStr(toHex(new Uint8Array(derived)), expectedHex);
}

export function getSessionCookie(request: Request): string {
  const cookieHeader = request.headers.get('cookie') || '';
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === SESSION_COOKIE_NAME) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return '';
}

export function buildSessionCookie(token: string, requestUrl: URL, maxAge = SESSION_TTL_SECONDS): string {
  const secureFlag = requestUrl.protocol === 'https:' ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(
    token
  )}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secureFlag}`;
}

export async function createAdminSession(
  userId: number,
  env: AdminEnv
): Promise<string> {
  if (!env.DB) throw new Error('D1 DB not bound');
  const nowIso = new Date().toISOString();
  await env.DB.prepare(`DELETE FROM admin_sessions WHERE expires_at <= ?`)
    .bind(nowIso)
    .run()
    .catch(() => null);

  const rawBytes = new Uint8Array(32);
  crypto.getRandomValues(rawBytes);
  const rawToken = toHex(rawBytes);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

  await env.DB.prepare(
    `INSERT INTO admin_sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)`
  )
    .bind(userId, tokenHash, expiresAt)
    .run();

  return rawToken;
}

export async function getAuthenticatedAdmin(
  request: Request,
  env: AdminEnv
): Promise<AdminUser | null> {
  if (!env.DB) return null;
  const rawToken = getSessionCookie(request);
  if (!rawToken) return null;

  const tokenHash = await sha256Hex(rawToken);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.role, s.expires_at
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  )
    .bind(tokenHash)
    .first<{ id: number; email: string; role: string; expires_at: string }>();

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await env.DB.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`).bind(tokenHash).run();
    return null;
  }

  return { id: row.id, email: row.email, role: row.role };
}

export async function authenticateWithCredentials(
  emailInput: string,
  passwordInput: string,
  env: AdminEnv
): Promise<{ ok: true; user: AdminUser } | { ok: false; status: number; error: string }> {
  if (!env.DB) {
    return { ok: false, status: 503, error: 'D1 database (DB binding) is not configured yet.' };
  }

  const email = emailInput.trim().toLowerCase();
  if (!email || !passwordInput) {
    return { ok: false, status: 400, error: 'Email and password are required.' };
  }

  const existing = await env.DB.prepare(
    `SELECT id, email, password_hash, role FROM admin_users WHERE email = ?`
  )
    .bind(email)
    .first<{ id: number; email: string; password_hash: string; role: string }>();

  if (existing) {
    const valid = await verifyPassword(passwordInput, existing.password_hash);
    if (!valid) {
      return { ok: false, status: 401, error: 'Invalid email or password.' };
    }
    return { ok: true, user: { id: existing.id, email: existing.email, role: existing.role } };
  }

  // Bootstrap first owner account if admin_users table is empty and ADMIN_EMAIL + ADMIN_PASSWORD secrets are set
  const countRow = await env.DB.prepare(`SELECT COUNT(*) as total FROM admin_users`).first<{
    total: number;
  }>();
  if ((countRow?.total ?? 0) === 0) {
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
      return {
        ok: false,
        status: 503,
        error: 'Set ADMIN_EMAIL and ADMIN_PASSWORD in shristicodex-admin Settings -> Variables.',
      };
    }
    const envEmail = env.ADMIN_EMAIL.trim().toLowerCase();
    const envPass = env.ADMIN_PASSWORD.trim();
    if (timingSafeEqualStr(email, envEmail) && timingSafeEqualStr(passwordInput, envPass)) {
      const hashed = await hashPassword(passwordInput);
      await env.DB.prepare(
        `INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'owner')`
      )
        .bind(envEmail, hashed)
        .run();

      const created = await env.DB.prepare(
        `SELECT id, email, role FROM admin_users WHERE email = ?`
      )
        .bind(envEmail)
        .first<AdminUser>();

      if (created) {
        return { ok: true, user: created };
      }
    }
  }

  return { ok: false, status: 401, error: 'Invalid email or password.' };
}
