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

export interface AdminEnv {
  ASSETS: AssetsBinding;
  DB?: D1Database;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  PUBLIC_SITE_URL?: string;
}

export type LeadStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'closed';

export interface AdminUser {
  id: number;
  email: string;
  role: string;
}
