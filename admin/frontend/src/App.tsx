import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import {
  FestivalsManager,
  PackagesManager,
  ReviewsManager,
  SitesManager,
  type FestivalRow,
  type PackageRow,
  type ReviewRow,
  type SiteRow,
} from './CmsManagers';
import { HealthMonitor, type SiteHealthData } from './HealthMonitor';

type LeadStatus = 'new' | 'contacted' | 'quoted' | 'won' | 'closed';
type AdminTab = 'overview' | 'leads' | 'packages' | 'sites' | 'festivals' | 'reviews' | 'system';

interface AdminUser {
  id: number;
  email: string;
  role: string;
}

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

const STATUSES: LeadStatus[] = ['new', 'contacted', 'quoted', 'won', 'closed'];

function csvEscape(val: unknown): string {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export default function App() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [siteHealth, setSiteHealth] = useState<SiteHealthData | null>(null);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [sites, setSites] = useState<SiteRow[]>([]);
  const [festivals, setFestivals] = useState<FestivalRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedNotice, setSavedNotice] = useState('');

  const runLiveHealthCheck = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const res = await fetch('/api/admin/site-health', { credentials: 'include' });
      if (res.ok) {
        setSiteHealth((await res.json()) as SiteHealthData);
      }
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  const loadDashboard = useCallback(
    async (status = statusFilter, query = searchQuery) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (query.trim()) params.set('q', query.trim());

        const [statsRes, leadsRes, pkgRes, siteRes, festRes, revRes, siteHealthRes] = await Promise.all([
          fetch('/api/admin/stats', { credentials: 'include' }),
          fetch(`/api/admin/leads?${params.toString()}`, { credentials: 'include' }),
          fetch('/api/admin/packages', { credentials: 'include' }),
          fetch('/api/admin/sites', { credentials: 'include' }),
          fetch('/api/admin/festivals', { credentials: 'include' }),
          fetch('/api/admin/reviews', { credentials: 'include' }),
          fetch('/api/admin/site-health', { credentials: 'include' }),
        ]);

        if (statsRes.status === 401 || leadsRes.status === 401) {
          setUser(null);
          return;
        }

        const statsData = (await statsRes.json()) as AdminStats & { ok: boolean; error?: string };
        const leadsData = (await leadsRes.json()) as {
          ok: boolean;
          leads?: LeadRow[];
          error?: string;
        };

        if (!statsRes.ok || !leadsRes.ok) {
          setAuthError(statsData.error || leadsData.error || 'Failed to load data.');
          return;
        }

        setAuthError('');
        setStats(statsData);
        setLeads(leadsData.leads || []);
        if (pkgRes.ok) setPackages(((await pkgRes.json()) as { packages?: PackageRow[] }).packages || []);
        if (siteRes.ok) setSites(((await siteRes.json()) as { sites?: SiteRow[] }).sites || []);
        if (festRes.ok) setFestivals(((await festRes.json()) as { festivals?: FestivalRow[] }).festivals || []);
        if (revRes.ok) setReviews(((await revRes.json()) as { reviews?: ReviewRow[] }).reviews || []);
        if (siteHealthRes.ok) setSiteHealth((await siteHealthRes.json()) as SiteHealthData);
      } catch {
        setAuthError('Network error while connecting to admin backend.');
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, searchQuery]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
          const data = (await res.json()) as { ok: boolean; user?: AdminUser };
          if (!cancelled && data.user) {
            setUser(data.user);
          }
        }
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user, loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const raw = await res.text();
      let data: { ok?: boolean; user?: AdminUser; error?: string } = {};
      try {
        data = JSON.parse(raw) as { ok?: boolean; user?: AdminUser; error?: string };
      } catch {
        data = { error: `Server error (${res.status})` };
      }
      if (!res.ok || !data.user) {
        setAuthError(data.error || `Login failed (${res.status}).`);
        return;
      }
      setUser(data.user);
      setPassword('');
    } catch {
      setAuthError('Network error during sign in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => null);
    setUser(null);
    setStats(null);
    setLeads([]);
  };

  const handleStatusChange = async (id: number, nextStatus: LeadStatus) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l)));
        setSavedNotice('Status updated');
        setTimeout(() => setSavedNotice(''), 2200);
        loadDashboard();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleNotesSave = async (id: number, notes: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, notes } : l)));
        setSavedNotice('Notes saved');
        setTimeout(() => setSavedNotice(''), 2200);
      }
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
        credentials: 'include',
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        loadDashboard();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Reference ID',
      'Type',
      'Status',
      'Name',
      'Email',
      'Phone',
      'Business',
      'Project / Topic',
      'Budget',
      'Timeline',
      'Message',
      'Notes',
      'Created At',
    ];
    const rows = leads.map((l) => [
      l.reference_id,
      l.form_type,
      l.status,
      l.name,
      l.email,
      l.phone,
      l.business_name,
      l.form_type === 'quote' ? l.project_type : `${l.enquiry_type} - ${l.subject}`,
      l.budget,
      l.timeline,
      l.message,
      l.notes,
      l.created_at,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shristicodex-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const winRate = useMemo(() => {
    if (!stats || stats.totalLeads === 0) return '0%';
    return `${Math.round(((stats.byStatus.won || 0) / stats.totalLeads) * 100)}%`;
  }, [stats]);

  if (checkingSession) {
    return (
      <div className="sc-admin-login-wrap" style={{ color: '#94a3b8' }}>
        Checking session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="sc-admin-login-wrap">
        <div className="sc-admin-login-card">
          <div className="sc-admin-brand">
            <div className="sc-admin-brand-badge">SC</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#f8fafc' }}>
                ShristiCodex Admin
              </div>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                Isolated Operations & CRM Portal
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label htmlFor="admin-email" className="sc-admin-label">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                className="sc-admin-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="sc-admin-label">
                Password
              </label>
              <div className="sc-admin-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="sc-admin-input"
                  style={{ paddingRight: '2.5rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="sc-admin-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {authError && (
              <div
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '9px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#fca5a5',
                  fontSize: '0.85rem',
                }}
              >
                {authError}
              </div>
            )}

            <button type="submit" className="sc-admin-btn-primary" disabled={loggingIn}>
              <Lock size={16} />
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.35rem',
              paddingTop: '1rem',
              borderTop: '1px solid #1e293b',
              fontSize: '0.78rem',
              color: '#64748b',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>HttpOnly Cookie Session</span>
            <span>Private & No-Index</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sc-admin-shell">
      <aside className="sc-admin-sidebar">
        <div>
          <div className="sc-admin-brand" style={{ marginBottom: '0.5rem' }}>
            <div className="sc-admin-brand-badge">SC</div>
            <div>
              <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.98rem' }}>
                ShristiCodex
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{user.email}</div>
            </div>
          </div>

          <nav className="sc-admin-nav" aria-label="Admin navigation">
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={17} /> Overview
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'leads' ? 'active' : ''}`}
              onClick={() => setActiveTab('leads')}
            >
              <Users size={17} /> Leads CRM
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'packages' ? 'active' : ''}`}
              onClick={() => setActiveTab('packages')}
            >
              <Package size={17} /> Packages
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'sites' ? 'active' : ''}`}
              onClick={() => setActiveTab('sites')}
            >
              <Globe size={17} /> Websites
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'festivals' ? 'active' : ''}`}
              onClick={() => setActiveTab('festivals')}
            >
              <Calendar size={17} /> 2027 Festivals
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              <Star size={17} /> Reviews ({reviews.filter((r) => r.status === 'pending').length})
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'system' ? 'active' : ''}`}
              onClick={() => setActiveTab('system')}
            >
              <Activity size={17} /> Health &amp; Security
            </button>
          </nav>
        </div>

        <button type="button" className="sc-admin-btn-ghost" onClick={handleLogout}>
          <LogOut size={15} /> Sign Out
        </button>
      </aside>

      <div className="sc-admin-main">
        <header className="sc-admin-topbar">
          <div>
            <h1 style={{ margin: 0, fontSize: '1.2rem', color: '#f8fafc' }}>
              {activeTab === 'overview'
                ? 'Dashboard Overview'
                : activeTab === 'leads'
                ? 'Leads CRM'
                : activeTab === 'packages'
                ? 'Packages & Pricing'
                : activeTab === 'sites'
                ? 'Live Websites Showcase'
                : activeTab === 'festivals'
                ? '2027 Indian Festival Themes'
                : activeTab === 'reviews'
                ? 'Client Reviews Moderation'
                : 'Live Site Health & Security'}
            </h1>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>
              Dedicated Admin Worker · Shared Cloudflare D1
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {siteHealth && (
              <button
                type="button"
                className={`sc-admin-pill ${siteHealth.summary.allOperational ? 'sc-pill-ok' : 'sc-pill-danger'}`}
                style={{ border: 0, cursor: 'pointer' }}
                onClick={() => setActiveTab('system')}
              >
                <Activity size={13} />
                {siteHealth.summary.upCount}/{siteHealth.summary.totalCount} Pages UP · {siteHealth.security.threatLevel}
              </button>
            )}
            {savedNotice && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.82rem',
                  color: '#4ade80',
                }}
              >
                <CheckCircle2 size={15} /> {savedNotice}
              </span>
            )}
            <button
              type="button"
              className="sc-admin-btn-ghost"
              onClick={handleExportCsv}
              disabled={leads.length === 0}
            >
              <Download size={15} /> Export CSV
            </button>
            <button
              type="button"
              className="sc-admin-btn-ghost"
              onClick={() => loadDashboard()}
              disabled={loading}
            >
              <RefreshCw size={15} /> {loading ? 'Syncing...' : 'Refresh'}
            </button>
          </div>
        </header>

        <main className="sc-admin-content">
          {authError && (
            <div
              className="sc-admin-card"
              style={{
                marginBottom: '1.25rem',
                borderColor: 'rgba(239, 68, 68, 0.45)',
                background: 'rgba(239, 68, 68, 0.08)',
                color: '#fca5a5',
              }}
            >
              {authError}
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div className="sc-pulse-strip">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span className={`sc-admin-pill ${siteHealth?.summary.allOperational ? 'sc-pill-ok' : 'sc-pill-warn'}`}>
                    <Activity size={13} />
                    {siteHealth
                      ? `${siteHealth.summary.upCount}/${siteHealth.summary.totalCount} User Pages Operational`
                      : 'Checking Site Health...'}
                  </span>
                  <span className={`sc-admin-pill ${siteHealth?.security.threatLevel === 'Normal' ? 'sc-pill-ok' : 'sc-pill-danger'}`}>
                    {siteHealth?.security.threatLevel === 'Normal' ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
                    Security: {siteHealth?.security.threatLevel || 'Normal'} ({siteHealth?.security.blocked24h ?? 0} blocked 24h)
                  </span>
                  {siteHealth && (
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                      Avg Latency: <strong style={{ color: '#38bdf8' }}>{siteHealth.summary.avgLatencyMs} ms</strong>
                    </span>
                  )}
                </div>
                <button type="button" className="sc-admin-btn-ghost" onClick={() => setActiveTab('system')}>
                  Inspect Health &amp; Attacks →
                </button>
              </div>

              <div className="sc-admin-kpi-grid">
                <div className="sc-admin-card">
                  <div className="sc-kpi-label">Total Leads</div>
                  <div className="sc-kpi-value">{stats?.totalLeads ?? 0}</div>
                </div>
                <div className="sc-admin-card">
                  <div className="sc-kpi-label">New Enquiries</div>
                  <div className="sc-kpi-value" style={{ color: '#60a5fa' }}>{stats?.byStatus.new ?? 0}</div>
                </div>
                <div className="sc-admin-card">
                  <div className="sc-kpi-label">Quoted</div>
                  <div className="sc-kpi-value" style={{ color: '#facc15' }}>{stats?.byStatus.quoted ?? 0}</div>
                </div>
                <div className="sc-admin-card">
                  <div className="sc-kpi-label">Won Projects</div>
                  <div className="sc-kpi-value" style={{ color: '#4ade80' }}>{stats?.byStatus.won ?? 0}</div>
                </div>
                <div className="sc-admin-card">
                  <div className="sc-kpi-label">Win Rate</div>
                  <div className="sc-kpi-value">{winRate}</div>
                </div>
                <div className="sc-admin-card">
                  <div className="sc-kpi-label">D1 Site Visits</div>
                  <div className="sc-kpi-value" style={{ color: '#38bdf8' }}>{stats?.totalVisits ?? 0}</div>
                </div>
              </div>

              <div className="sc-admin-card" style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.95rem' }}>Lead Pipeline Distribution</strong>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    Pending Reviews: {reviews.filter((r) => r.status === 'pending').length}
                  </span>
                </div>
                <div className="sc-funnel-bar">
                  {(['new', 'contacted', 'quoted', 'won', 'closed'] as LeadStatus[]).map((st) => {
                    const count = stats?.byStatus[st] ?? 0;
                    const pct = stats && stats.totalLeads > 0 ? (count / stats.totalLeads) * 100 : 0;
                    const colors: Record<LeadStatus, string> = {
                      new: '#3b82f6',
                      contacted: '#a855f7',
                      quoted: '#eab308',
                      won: '#22c55e',
                      closed: '#64748b',
                    };
                    return pct > 0 ? (
                      <div key={st} style={{ width: `${pct}%`, background: colors[st] }} title={`${st}: ${count}`} />
                    ) : null;
                  })}
                </div>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.78rem', color: '#94a3b8' }}>
                  <span>● New: {stats?.byStatus.new ?? 0}</span>
                  <span>● Contacted: {stats?.byStatus.contacted ?? 0}</span>
                  <span>● Quoted: {stats?.byStatus.quoted ?? 0}</span>
                  <span>● Won: {stats?.byStatus.won ?? 0}</span>
                  <span>● Closed: {stats?.byStatus.closed ?? 0}</span>
                </div>
              </div>

              <div className="sc-admin-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Recent Leads</h2>
                  <button
                    type="button"
                    className="sc-admin-btn-ghost"
                    onClick={() => setActiveTab('leads')}
                  >
                    Manage All Leads →
                  </button>
                </div>

                {leads.length === 0 ? (
                  <div style={{ color: '#64748b', padding: '1.5rem 0', textAlign: 'center' }}>
                    No enquiries recorded yet.
                  </div>
                ) : (
                  <div className="sc-admin-table-wrap">
                    <table className="sc-admin-table">
                      <thead>
                        <tr>
                          <th>Ref</th>
                          <th>Client</th>
                          <th>Project / Topic</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leads.slice(0, 6).map((lead) => (
                          <tr
                            key={lead.id}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setActiveTab('leads')}
                          >
                            <td style={{ fontFamily: 'monospace', color: '#facc15' }}>
                              {lead.reference_id}
                            </td>
                            <td>
                              <div style={{ fontWeight: 600 }}>{lead.name}</div>
                              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{lead.phone}</div>
                            </td>
                            <td>
                              {lead.form_type === 'quote'
                                ? `${lead.project_type} (${lead.budget || 'N/A'})`
                                : lead.subject}
                            </td>
                            <td>
                              <span className={`sc-admin-pill sc-status-${lead.status}`}>
                                {lead.status}
                              </span>
                            </td>
                            <td style={{ color: '#94a3b8', whiteSpace: 'nowrap' }}>
                              {lead.created_at}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'leads' && (
            <>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                  alignItems: 'center',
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
                      color: '#64748b',
                    }}
                  />
                  <input
                    type="search"
                    className="sc-admin-input"
                    style={{ paddingLeft: '2.35rem' }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, phone, or SC-..."
                  />
                </div>
                <select
                  className="sc-admin-input"
                  style={{ width: 'auto', minWidth: '150px' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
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
                  className="sc-admin-btn-primary"
                  onClick={() => loadDashboard(statusFilter, searchQuery)}
                >
                  Apply
                </button>
              </div>

              <div style={{ display: 'grid', gap: '0.9rem' }}>
                {leads.length === 0 && !loading && (
                  <div className="sc-admin-card" style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
                    No leads match your filter.
                  </div>
                )}

                {leads.map((lead) => {
                  const waPhone = lead.phone.replace(/[^\d]/g, '');
                  const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
                    `Hi ${lead.name}, thanks for reaching out to ShristiCodex (${lead.reference_id})!`
                  )}`;
                  const mailHref = `mailto:${lead.email}?subject=${encodeURIComponent(
                    `Re: Your ShristiCodex Enquiry (${lead.reference_id})`
                  )}`;

                  return (
                    <div key={lead.id} className="sc-admin-card">
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          marginBottom: '0.65rem',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '1.02rem' }}>{lead.name}</strong>
                            <span className={`sc-admin-pill sc-status-${lead.status}`}>{lead.status}</span>
                            <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#facc15' }}>
                              {lead.reference_id}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                            {lead.email} · {lead.phone}
                            {lead.business_name ? ` · ${lead.business_name}` : ''}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                          {waPhone && (
                            <a href={waHref} target="_blank" rel="noreferrer" className="sc-admin-btn-ghost">
                              <MessageCircle size={15} /> WhatsApp
                            </a>
                          )}
                          <a href={mailHref} className="sc-admin-btn-ghost">
                            <Mail size={15} /> Email
                          </a>
                          <select
                            className="sc-admin-input"
                            style={{ width: 'auto', padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                            value={lead.status}
                            disabled={savingId === lead.id}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s.toUpperCase()}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="sc-admin-btn-ghost"
                            style={{ color: '#f87171' }}
                            disabled={savingId === lead.id}
                            onClick={() => handleDelete(lead.id)}
                            aria-label="Delete lead"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '0.55rem' }}>
                        {lead.form_type === 'quote'
                          ? `Quote · Project: ${lead.project_type || '-'} · Budget: ${lead.budget || '-'} · Timeline: ${lead.timeline || '-'}`
                          : `Contact · Topic: ${lead.enquiry_type || '-'} · Subject: ${lead.subject || '-'}`}
                      </div>

                      <p style={{ margin: '0 0 0.85rem', whiteSpace: 'pre-wrap', lineHeight: 1.5, color: '#e2e8f0' }}>
                        {lead.message}
                      </p>

                      <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                        <input
                          type="text"
                          className="sc-admin-input"
                          style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
                          defaultValue={lead.notes || ''}
                          placeholder="Internal notes (click outside to save)..."
                          onBlur={(e) => {
                            if (e.target.value !== (lead.notes || '')) {
                              handleNotesSave(lead.id, e.target.value);
                            }
                          }}
                        />
                        <span style={{ fontSize: '0.76rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                          {lead.created_at}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'packages' && (
            <PackagesManager
              packages={packages}
              onRefresh={() => loadDashboard()}
              notify={(msg) => {
                setSavedNotice(msg);
                setTimeout(() => setSavedNotice(''), 2200);
              }}
            />
          )}

          {activeTab === 'sites' && (
            <SitesManager
              sites={sites}
              onRefresh={() => loadDashboard()}
              notify={(msg) => {
                setSavedNotice(msg);
                setTimeout(() => setSavedNotice(''), 2200);
              }}
            />
          )}

          {activeTab === 'festivals' && (
            <FestivalsManager
              festivals={festivals}
              onRefresh={() => loadDashboard()}
              notify={(msg) => {
                setSavedNotice(msg);
                setTimeout(() => setSavedNotice(''), 2200);
              }}
            />
          )}

          {activeTab === 'reviews' && (
            <ReviewsManager
              reviews={reviews}
              onRefresh={() => loadDashboard()}
              notify={(msg) => {
                setSavedNotice(msg);
                setTimeout(() => setSavedNotice(''), 2200);
              }}
            />
          )}

          {activeTab === 'system' && (
            <HealthMonitor
              healthData={siteHealth}
              checking={checkingHealth}
              onRunCheck={runLiveHealthCheck}
            />
          )}
        </main>
      </div>
    </div>
  );
}
