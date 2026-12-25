export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<{ success: boolean; meta: Record<string, unknown>; results?: T[] }>;
  all<T = Record<string, unknown>>(): Promise<{ success: boolean; results: T[]; meta: Record<string, unknown> }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface AssetsBinding {
  fetch: (request: Request) => Promise<Response>;
}

export interface BackendEnv {
  ASSETS: AssetsBinding;
  DB?: D1Database;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  CONTACT_RECIPIENT?: string;
  VITE_WHATSAPP_NUMBER?: string;
  ADMIN_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

export type LeadStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'closed';
