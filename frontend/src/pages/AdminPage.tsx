import { useCallback, useEffect, useState } from 'react';
import { Lock, LogOut, RefreshCw, Search, Trash2 } from 'lucide-react';
import { usePageSeo } from '../utils/seo';

type LeadStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'closed';

interface LeadRow {
  id: number;
  reference_id: string;
  form_type: 'quote' | 'contact';
  name: string;
  email: string;
  phone: string;
  business_name: string;
  project_type: string;
  budget: string;
  timeline: string;
  reference_url: string;
  enquiry_type: string;
  subject: string;
  message: string;
  status: LeadStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface AdminStats {
  totalLeads: number;
  byStatus: Record<LeadStatus, number>;
  totalVisits: number;
}

const SESSION_KEY = 'sc_admin_token';
const STATUSES: LeadStatus[] = ['new', 'contacted', 'quoted', 'won', 'closed'];

export function AdminPage() {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [tokenInput, setTokenInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const loadDashboard = useCallback(
    async (activeToken: string, status = statusFilter, query = searchQuery) => {
      setLoading(true);
      setAuthError('');
      try {
        const headers = { Authorization: `Bearer ${activeToken}` };
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (query.trim()) params.set('q', query.trim());

        const [statsRes, leadsRes] = await Promise.all([
          fetch('/api/admin/stats', { headers }),
          fetch(`/api/admin/leads?${params.toString()}`, { headers }),
        ]);

        if (statsRes.status === 401 || leadsRes.status === 401) {
          sessionStorage.removeItem(SESSION_KEY);
          setToken('');
          setAuthError('Invalid admin secret. Please try again.');
          return;
        }

        const statsData = (await statsRes.json()) as AdminStats & { ok: boolean; error?: string };
        const leadsData = (await leadsRes.json()) as {
          ok: boolean;
          leads?: LeadRow[];
          error?: string;
        };

        if (!statsRes.ok || !leadsRes.ok) {
          setAuthError(statsData.error || leadsData.error || 'Failed to load admin data.');
          return;
        }

        setStats(statsData);
        setLeads(leadsData.leads || []);
      } catch {
        setAuthError('Network error while connecting to backend.');
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, searchQuery]
  );

  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token, loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) return;
    sessionStorage.setItem(SESSION_KEY, trimmed);
    setToken(trimmed);
    setTokenInput('');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setToken('');
    setStats(null);
    setLeads([]);
  };

  const handleStatusChange = async (id: number, nextStatus: LeadStatus) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l)));
        loadDashboard(token);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleNotesSave = async (id: number, notes: string) => {
    setSavingId(id);
    try {
      await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes }),
      });
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        loadDashboard(token);
      }
    } finally {
      setSavingId(null);
    }
  };

  usePageSeo({
    title: 'Admin Leads | ShristiCodex',
    description: 'Private ShristiCodex leads management portal.',
    path: '/admin',
    noIndex: true,
  });

  return (
    <>

      <section className="section" style={{ minHeight: '72vh', paddingTop: '6.5rem' }}>
        <div className="container" style={{ maxWidth: '1120px' }}>
          {!token ? (
            <div
              className="card"
              style={{ maxWidth: '440px', margin: '3rem auto', padding: '2rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <Lock size={20} />
                <h1 style={{ fontSize: '1.35rem', margin: 0 }}>Admin Portal</h1>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                Enter your <code>ADMIN_SECRET</code> configured in Cloudflare Workers.
              </p>
              <form onSubmit={handleLogin} style={{ display: 'grid', gap: '0.9rem' }}>
                <input
                  type="password"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Admin secret token"
                  autoComplete="current-password"
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-elevated)',
                    color: 'var(--text)',
                  }}
                />
                {authError && (
                  <div style={{ color: '#ef4444', fontSize: '0.88rem' }}>{authError}</div>
                )}
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Unlock Dashboard'}
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div>
                  <h1 style={{ fontSize: '1.75rem', margin: 0 }}>ShristiCodex Leads CRM</h1>
                  <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
                    Stored in Cloudflare D1
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => loadDashboard(token)}
                    disabled={loading}
                  >
                    <RefreshCw size={16} /> Refresh
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                    <LogOut size={16} /> Lock
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  className="card"
                  style={{ padding: '1rem', marginBottom: '1.25rem', borderColor: '#ef4444', color: '#ef4444' }}
                >
                  {authError}
                </div>
              )}

              {stats && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '0.9rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Leads</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.totalLeads}</div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>New</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.byStatus.new ?? 0}</div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Quoted</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.byStatus.quoted ?? 0}</div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Won</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.byStatus.won ?? 0}</div>
                  </div>
                  <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>D1 Visits</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.totalVisits}</div>
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div style={{ position: 'relative', flex: '1 1 260px' }}>
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, phone, or SC-..."
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.9rem 0.65rem 2.3rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border)',
                      background: 'var(--bg-elevated)',
                      color: 'var(--text)',
                    }}
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{
                    padding: '0.65rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-elevated)',
                    color: 'var(--text)',
                  }}
                >
                  <option value="">All Statuses</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => loadDashboard(token, statusFilter, searchQuery)}
                >
                  Filter
                </button>
              </div>

              <div style={{ display: 'grid', gap: '1rem' }}>
                {leads.length === 0 && !loading && (
                  <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No leads found.
                  </div>
                )}

                {leads.map((lead) => (
                  <div key={lead.id} className="card" style={{ padding: '1.25rem' }}>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <div>
                        <strong>{lead.name}</strong>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          ({lead.reference_id} · {lead.form_type.toUpperCase()})
                        </span>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {lead.email} · {lead.phone}
                          {lead.business_name ? ` · ${lead.business_name}` : ''}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <select
                          value={lead.status}
                          disabled={savingId === lead.id}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                          style={{
                            padding: '0.4rem 0.65rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            background: 'var(--bg-elevated)',
                            color: 'var(--text)',
                          }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.toUpperCase()}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => handleDelete(lead.id)}
                          disabled={savingId === lead.id}
                          aria-label="Delete lead"
                          style={{ padding: '0.45rem 0.6rem', color: '#ef4444' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.88rem', marginBottom: '0.65rem', color: 'var(--text-muted)' }}>
                      {lead.form_type === 'quote'
                        ? `Project: ${lead.project_type || '-'} · Budget: ${lead.budget || '-'} · Timeline: ${lead.timeline || '-'}`
                        : `Topic: ${lead.enquiry_type || '-'} · Subject: ${lead.subject || '-'}`}
                    </div>

                    <p style={{ margin: '0 0 0.8rem', whiteSpace: 'pre-wrap', fontSize: '0.94rem' }}>
                      {lead.message}
                    </p>

                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                      <input
                        type="text"
                        defaultValue={lead.notes || ''}
                        placeholder="Internal notes (blur to save)..."
                        onBlur={(e) => {
                          if (e.target.value !== (lead.notes || '')) {
                            handleNotesSave(lead.id, e.target.value);
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '0.5rem 0.75rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg-elevated)',
                          color: 'var(--text)',
                          fontSize: '0.88rem',
                        }}
                      />
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {lead.created_at}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
