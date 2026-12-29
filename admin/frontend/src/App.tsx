import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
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
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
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
import { HealthMonitor, type PageHealthItem, type SiteHealthData } from './HealthMonitor';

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

interface BackendHealthPayload {
  ok: boolean;
  checkedAt: string;
  baseUrl: string;
  targets: { label: string; path: string }[];
  security: SiteHealthData['security'];
}

const STATUSES: LeadStatus[] = ['new', 'contacted', 'quoted', 'won', 'closed'];

function csvEscape(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

async function probePublicPagesFromBrowser(payload: BackendHealthPayload): Promise<SiteHealthData> {
  const pages: PageHealthItem[] = await Promise.all(
    payload.targets.map(async (target) => {
      const started = performance.now();
      try {
        const res = await fetch(`${payload.baseUrl}${target.path}`, {
          method: 'GET',
          cache: 'no-store',
        });
        return {
          label: target.label,
          path: target.path,
          status: res.status,
          up: res.ok,
          latencyMs: Math.max(1, Math.round(performance.now() - started)),
        };
      } catch {
        return {
          label: target.label,
          path: target.path,
          status: 0,
          up: false,
          latencyMs: Math.max(1, Math.round(performance.now() - started)),
        };
      }
    })
  );

  const upCount = pages.filter((p) => p.up).length;
  const avgLatencyMs = Math.round(
    pages.reduce((sum, p) => sum + p.latencyMs, 0) / Math.max(1, pages.length)
  );

  return {
    ok: true,
    checkedAt: new Date().toISOString(),
    baseUrl: payload.baseUrl,
    summary: {
      upCount,
      totalCount: pages.length,
      allOperational: upCount === pages.length,
      avgLatencyMs,
    },
    pages,
    security: payload.security,
  };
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
  const [istClock, setIstClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setIstClock(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const runLiveHealthCheck = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const res = await fetch('/api/admin/site-health', { credentials: 'include' });
      if (res.ok) {
        const payload = (await res.json()) as BackendHealthPayload;
        const measured = await probePublicPagesFromBrowser(payload);
        setSiteHealth(measured);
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
        if (siteHealthRes.ok) {
          const payload = (await siteHealthRes.json()) as BackendHealthPayload;
          probePublicPagesFromBrowser(payload).then(setSiteHealth);
        }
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

  const handleExportCsv = async () => {
    let exportRows = leads;
    try {
      const res = await fetch('/api/admin/leads?limit=500', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as { leads?: LeadRow[] };
        if (Array.isArray(data.leads)) exportRows = data.leads;
      }
    } catch {
      // Fallback to currently loaded leads
    }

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
    const rows = exportRows.map((l) => [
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

  const pendingReviewsCount = useMemo(
    () => reviews.filter((r) => r.status === 'pending').length,
    [reviews]
  );

  const forcedFestival = useMemo(
    () => festivals.find((f) => f.is_forced === 1) || null,
    [festivals]
  );

  if (checkingSession) {
    return (
      <div className="sc-admin-login-wrap" style={{ color: '#94a3b8' }}>
        Checking secure session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="sc-admin-login-wrap">
        <div className="sc-admin-login-card">
          <div className="sc-admin-brand" style={{ marginBottom: '1.6rem' }}>
            <img src="/shristicodex-logo.webp" alt="ShristiCodex" className="sc-logo-img" />
            <div>
              <div className="sc-brand-wordmark">
                Shristi<span>Codex</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Operations &amp; CRM Console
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
                  padding: '0.68rem 0.85rem',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#fca5a5',
                  fontSize: '0.84rem',
                }}
              >
                {authError}
              </div>
            )}

            <button type="submit" className="sc-admin-btn-primary" disabled={loggingIn}>
              <Lock size={16} />
              {loggingIn ? 'Authenticating...' : 'Sign In to Console'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.35rem',
              paddingTop: '1rem',
              borderTop: '1px solid rgba(148, 163, 184, 0.15)',
              fontSize: '0.78rem',
              color: '#64748b',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>HttpOnly Cookie · PBKDF2</span>
            <span>Private &amp; No-Index</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sc-admin-shell sc-admin-bg">
      <aside className="sc-admin-sidebar">
        <div>
          <div className="sc-admin-brand">
            <img src="/shristicodex-logo.webp" alt="ShristiCodex" className="sc-logo-img" />
            <div>
              <div className="sc-brand-wordmark">
                Shristi<span>Codex</span>
              </div>
              <div style={{ fontSize: '0.73rem', color: '#64748b' }}>{user.email}</div>
            </div>
          </div>

          <nav className="sc-admin-nav" aria-label="Admin navigation">
            <div className="sc-nav-section-label">Operations</div>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <span className="sc-admin-nav-btn-left">
                <LayoutDashboard size={17} /> Overview
              </span>
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'leads' ? 'active' : ''}`}
              onClick={() => setActiveTab('leads')}
            >
              <span className="sc-admin-nav-btn-left">
                <Users size={17} /> Leads CRM
              </span>
              {(stats?.byStatus.new ?? 0) > 0 && (
                <span className="sc-nav-badge">{stats?.byStatus.new}</span>
              )}
            </button>

            <div className="sc-nav-section-label">Website CMS</div>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'packages' ? 'active' : ''}`}
              onClick={() => setActiveTab('packages')}
            >
              <span className="sc-admin-nav-btn-left">
                <Package size={17} /> Packages
              </span>
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'sites' ? 'active' : ''}`}
              onClick={() => setActiveTab('sites')}
            >
              <span className="sc-admin-nav-btn-left">
                <Globe size={17} /> Websites
              </span>
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'festivals' ? 'active' : ''}`}
              onClick={() => setActiveTab('festivals')}
            >
              <span className="sc-admin-nav-btn-left">
                <Calendar size={17} /> 2027 Festivals
              </span>
            </button>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'reviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              <span className="sc-admin-nav-btn-left">
                <Star size={17} /> Reviews
              </span>
              {pendingReviewsCount > 0 && (
                <span className="sc-nav-badge">{pendingReviewsCount}</span>
              )}
            </button>

            <div className="sc-nav-section-label">Infrastructure</div>
            <button
              type="button"
              className={`sc-admin-nav-btn ${activeTab === 'system' ? 'active' : ''}`}
              onClick={() => setActiveTab('system')}
            >
              <span className="sc-admin-nav-btn-left">
                <Activity size={17} /> Health &amp; Security
              </span>
            </button>
          </nav>
        </div>

        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <a
            href="https://shristicodex.shristicodexpvt.workers.dev"
            target="_blank"
            rel="noreferrer"
            className="sc-admin-btn-ghost"
          >
            <ExternalLink size={15} /> Open Public Site
          </a>
          <button type="button" className="sc-admin-btn-ghost" onClick={handleLogout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="sc-admin-main">
        <header className="sc-admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <img
              src="/shristicodex-logo.webp"
              alt="ShristiCodex"
              className="sc-logo-img sc-mobile-only-btn"
              style={{ width: 34, height: 34 }}
            />
            <div>
              <h1 style={{ margin: 0, fontSize: '1.08rem', color: '#f8fafc', fontWeight: 700 }}>
                {activeTab === 'overview'
                  ? 'Executive Overview'
                  : activeTab === 'leads'
                  ? 'Leads CRM'
                  : activeTab === 'packages'
                  ? 'Packages & Pricing'
                  : activeTab === 'sites'
                  ? 'Live Websites'
                  : activeTab === 'festivals'
                  ? '2027 Festivals'
                  : activeTab === 'reviews'
                  ? 'Client Reviews'
                  : 'Health & Security'}
              </h1>
              <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={12} /> {istClock} IST
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {siteHealth && (
              <button
                type="button"
                className={`sc-admin-pill ${siteHealth.summary.allOperational ? 'sc-pill-ok' : 'sc-pill-danger'}`}
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveTab('system')}
              >
                <span className="sc-dot-pulse" />
                {siteHealth.summary.upCount}/{siteHealth.summary.totalCount} UP
              </button>
            )}
            {savedNotice && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.8rem',
                  color: '#34d399',
                }}
              >
                <CheckCircle2 size={14} /> {savedNotice}
              </span>
            )}
            <button
              type="button"
              className="sc-admin-btn-ghost"
              onClick={handleExportCsv}
              disabled={leads.length === 0}
            >
              <Download size={14} /> CSV
            </button>
            <button
              type="button"
              className="sc-admin-btn-ghost"
              onClick={() => loadDashboard()}
              disabled={loading}
              aria-label="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'sc-spin' : ''} />
            </button>
            <button
              type="button"
              className="sc-admin-btn-ghost sc-mobile-only-btn"
              onClick={handleLogout}
              aria-label="Sign Out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </header>

        <nav className="sc-mobile-tabs-bar" aria-label="Mobile navigation">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'leads', label: `Leads (${stats?.byStatus.new ?? 0})`, icon: Users },
              { id: 'packages', label: 'Packages', icon: Package },
              { id: 'sites', label: 'Websites', icon: Globe },
              { id: 'festivals', label: 'Festivals', icon: Calendar },
              { id: 'reviews', label: `Reviews (${pendingReviewsCount})`, icon: Star },
              { id: 'system', label: 'Health', icon: Activity },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`sc-mobile-tab-chip ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={14} /> {item.label}
              </button>
            );
          })}
        </nav>

        <main key={activeTab} className="sc-admin-content">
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
              <div className="sc-hero-banner">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <span className="sc-dot-pulse" />
                    <strong style={{ fontSize: '1.08rem', color: '#f8fafc' }}>
                      ShristiCodex Command Center
                    </strong>
                    {forcedFestival && (
                      <span className="sc-admin-pill sc-pill-warn">
                        <Sparkles size={12} /> Forced Theme: {forcedFestival.name}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.83rem', color: '#94a3b8', marginTop: '0.35rem' }}>
                    {siteHealth
                      ? `${siteHealth.summary.upCount}/${siteHealth.summary.totalCount} public pages operational · Avg latency ${siteHealth.summary.avgLatencyMs} ms · Threat level: ${siteHealth.security.threatLevel}`
                      : 'Running live public page diagnostics...'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <button type="button" className="sc-admin-btn-ghost" onClick={() => setActiveTab('system')}>
                    <Activity size={15} /> Live Health Report
                  </button>
                  <button type="button" className="sc-admin-btn-primary" onClick={() => setActiveTab('leads')}>
                    Manage Leads →
                  </button>
                </div>
              </div>

              <div className="sc-admin-kpi-grid">
                <div className="sc-admin-card sc-admin-card-hover sc-kpi-card">
                  <div className="sc-kpi-head">
                    <span className="sc-kpi-label">Total Leads</span>
                    <span className="sc-kpi-icon" style={{ background: 'rgba(234, 179, 8, 0.14)', color: '#facc15' }}>
                      <Users size={17} />
                    </span>
                  </div>
                  <div className="sc-kpi-value">{stats?.totalLeads ?? 0}</div>
                  <div className="sc-kpi-sub">Stored safely in D1</div>
                </div>

                <div className="sc-admin-card sc-admin-card-hover sc-kpi-card">
                  <div className="sc-kpi-head">
                    <span className="sc-kpi-label">New Enquiries</span>
                    <span className="sc-kpi-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
                      <Flame size={17} />
                    </span>
                  </div>
                  <div className="sc-kpi-value" style={{ color: '#60a5fa' }}>{stats?.byStatus.new ?? 0}</div>
                  <div className="sc-kpi-sub">Awaiting first response</div>
                </div>

                <div className="sc-admin-card sc-admin-card-hover sc-kpi-card">
                  <div className="sc-kpi-head">
                    <span className="sc-kpi-label">Win Rate</span>
                    <span className="sc-kpi-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}>
                      <Award size={17} />
                    </span>
                  </div>
                  <div className="sc-kpi-value" style={{ color: '#4ade80' }}>{winRate}</div>
                  <div className="sc-kpi-sub">{stats?.byStatus.won ?? 0} projects won</div>
                </div>

                <div className="sc-admin-card sc-admin-card-hover sc-kpi-card">
                  <div className="sc-kpi-head">
                    <span className="sc-kpi-label">D1 Site Visits</span>
                    <span className="sc-kpi-icon" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
                      <TrendingUp size={17} />
                    </span>
                  </div>
                  <div className="sc-kpi-value" style={{ color: '#38bdf8' }}>{stats?.totalVisits ?? 0}</div>
                  <div className="sc-kpi-sub">Tracked natively on Cloudflare</div>
                </div>
              </div>

              <div className="sc-two-col">
                <div className="sc-admin-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.98rem' }}>Lead Pipeline Distribution</strong>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {stats?.totalLeads ?? 0} total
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
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: '#94a3b8' }}>
                    <span style={{ color: '#60a5fa' }}>● New: {stats?.byStatus.new ?? 0}</span>
                    <span style={{ color: '#c084fc' }}>● Contacted: {stats?.byStatus.contacted ?? 0}</span>
                    <span style={{ color: '#facc15' }}>● Quoted: {stats?.byStatus.quoted ?? 0}</span>
                    <span style={{ color: '#4ade80' }}>● Won: {stats?.byStatus.won ?? 0}</span>
                    <span>● Closed: {stats?.byStatus.closed ?? 0}</span>
                  </div>
                </div>

                <div className="sc-admin-card" style={{ display: 'grid', gap: '0.7rem' }}>
                  <strong style={{ fontSize: '0.98rem' }}>Operations Pulse</strong>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                    <span style={{ color: '#94a3b8' }}>Active Packages / Websites</span>
                    <strong>{packages.filter((p) => p.is_active === 1).length} / {sites.filter((s) => s.is_active === 1).length}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                    <span style={{ color: '#94a3b8' }}>Pending Client Reviews</span>
                    <strong style={{ color: pendingReviewsCount > 0 ? '#facc15' : '#4ade80' }}>{pendingReviewsCount}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                    <span style={{ color: '#94a3b8' }}>Security Threat Level</span>
                    <span style={{ color: siteHealth?.security.threatLevel === 'Normal' ? '#4ade80' : '#f87171', fontWeight: 600 }}>
                      {siteHealth?.security.threatLevel === 'Normal' ? <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> : <ShieldAlert size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />}
                      {siteHealth?.security.threatLevel || 'Normal'}
                    </span>
                  </div>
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
                  <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Recent Leads</h2>
                  <button type="button" className="sc-admin-btn-ghost" onClick={() => setActiveTab('leads')}>
                    View All Leads →
                  </button>
                </div>

                {leads.length === 0 ? (
                  <div style={{ color: '#64748b', padding: '1.75rem 0', textAlign: 'center' }}>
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
                          <tr key={lead.id} style={{ cursor: 'pointer' }} onClick={() => setActiveTab('leads')}>
                            <td style={{ fontFamily: 'monospace', color: '#facc15' }}>{lead.reference_id}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <span className="sc-avatar-chip">{lead.name.slice(0, 2).toUpperCase()}</span>
                                <div>
                                  <div style={{ fontWeight: 600 }}>{lead.name}</div>
                                  <div style={{ fontSize: '0.77rem', color: '#94a3b8' }}>{lead.phone}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              {lead.form_type === 'quote'
                                ? `${lead.project_type} (${lead.budget || 'N/A'})`
                                : lead.subject}
                            </td>
                            <td>
                              <span className={`sc-admin-pill sc-status-${lead.status}`}>{lead.status}</span>
                            </td>
                            <td style={{ color: '#94a3b8', whiteSpace: 'nowrap' }}>{lead.created_at}</td>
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
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="sc-filter-pills">
                  <button
                    type="button"
                    className={`sc-filter-pill ${statusFilter === '' ? 'active' : ''}`}
                    onClick={() => {
                      setStatusFilter('');
                      loadDashboard('', searchQuery);
                    }}
                  >
                    ALL ({stats?.totalLeads ?? leads.length})
                  </button>
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`sc-filter-pill ${statusFilter === s ? 'active' : ''}`}
                      onClick={() => {
                        setStatusFilter(s);
                        loadDashboard(s, searchQuery);
                      }}
                    >
                      {s.toUpperCase()} ({stats?.byStatus[s] ?? 0})
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flex: '1 1 280px', maxWidth: '420px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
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
                      placeholder="Search name, email, phone, SC-..."
                    />
                  </div>
                  <button
                    type="button"
                    className="sc-admin-btn-primary"
                    onClick={() => loadDashboard(statusFilter, searchQuery)}
                  >
                    Search
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '0.9rem' }}>
                {leads.length === 0 && !loading && (
                  <div className="sc-admin-card" style={{ textAlign: 'center', color: '#64748b', padding: '2.25rem' }}>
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
                    <div key={lead.id} className="sc-admin-card sc-admin-card-hover">
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          marginBottom: '0.65rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span className="sc-avatar-chip">{lead.name.slice(0, 2).toUpperCase()}</span>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                              <strong style={{ fontSize: '1.02rem' }}>{lead.name}</strong>
                              <span className={`sc-admin-pill sc-status-${lead.status}`}>{lead.status}</span>
                              <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#facc15' }}>
                                {lead.reference_id}
                              </span>
                            </div>
                            <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                              {lead.email} · {lead.phone}
                              {lead.business_name ? ` · ${lead.business_name}` : ''}
                            </div>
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
