import { Activity, AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';

export interface PageHealthItem {
  label: string;
  path: string;
  status: number;
  up: boolean;
  latencyMs: number;
}

export interface SecurityEventItem {
  id: number;
  event_type: string;
  severity: 'low' | 'medium' | 'high';
  ip_address: string;
  path: string;
  details: string;
  created_at: string;
}

export interface SiteHealthData {
  ok: boolean;
  checkedAt: string;
  baseUrl: string;
  summary: {
    upCount: number;
    totalCount: number;
    allOperational: boolean;
    avgLatencyMs: number;
  };
  pages: PageHealthItem[];
  security: {
    threatLevel: 'Normal' | 'Elevated' | 'High Alert';
    blocked24h: number;
    blocked7d: number;
    byType: Record<string, number>;
    recentEvents: SecurityEventItem[];
  };
}

export function HealthMonitor({
  healthData,
  checking,
  onRunCheck,
}: {
  healthData: SiteHealthData | null;
  checking: boolean;
  onRunCheck: () => void;
}) {
  const threat = healthData?.security.threatLevel || 'Normal';
  const threatClass =
    threat === 'High Alert'
      ? 'sc-pill-danger'
      : threat === 'Elevated'
      ? 'sc-pill-warn'
      : 'sc-pill-ok';

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="sc-hero-banner" style={{ marginBottom: 0 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span className="sc-dot-pulse" />
            <strong style={{ fontSize: '1.08rem', color: '#f8fafc' }}>
              Live Public Website &amp; Threat Monitor
            </strong>
            {healthData && (
              <span
                className={`sc-admin-pill ${
                  healthData.summary.allOperational ? 'sc-pill-ok' : 'sc-pill-danger'
                }`}
              >
                {healthData.summary.allOperational
                  ? `ALL ${healthData.summary.totalCount} PAGES OPERATIONAL`
                  : `${healthData.summary.totalCount - healthData.summary.upCount} PAGE(S) DOWN`}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.4rem', wordBreak: 'break-all' }}>
            Target: <code>{healthData?.baseUrl || 'https://shristicodex.shristicodexpvt.workers.dev'}</code>
            {healthData?.checkedAt
              ? ` · Probed ${new Date(healthData.checkedAt).toLocaleTimeString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                })} IST`
              : ''}
          </div>
        </div>

        <button type="button" className="sc-admin-btn-primary" onClick={onRunCheck} disabled={checking}>
          <RefreshCw size={15} className={checking ? 'sc-spin' : ''} />
          {checking ? 'Probing 14 Pages...' : 'Run Live Health Check'}
        </button>
      </div>

      <div className="sc-admin-kpi-grid" style={{ marginBottom: 0 }}>
        <div className="sc-admin-card sc-admin-card-hover">
          <div className="sc-kpi-label">Pages Operational</div>
          <div
            className="sc-kpi-value"
            style={{ color: healthData?.summary.allOperational ? '#4ade80' : '#f87171' }}
          >
            {healthData ? `${healthData.summary.upCount}/${healthData.summary.totalCount}` : '--'}
          </div>
          <div className="sc-kpi-sub">Real browser HTTP probe</div>
        </div>
        <div className="sc-admin-card sc-admin-card-hover">
          <div className="sc-kpi-label">Avg Response Latency</div>
          <div className="sc-kpi-value" style={{ color: '#38bdf8' }}>
            {healthData ? `${healthData.summary.avgLatencyMs} ms` : '--'}
          </div>
          <div className="sc-kpi-sub">Across all routes &amp; APIs</div>
        </div>
        <div className="sc-admin-card sc-admin-card-hover">
          <div className="sc-kpi-label">Threat Status</div>
          <div style={{ marginTop: '0.65rem' }}>
            <span className={`sc-admin-pill ${threatClass}`}>
              {threat === 'Normal' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
              {threat}
            </span>
          </div>
          <div className="sc-kpi-sub" style={{ marginTop: '0.55rem' }}>
            CSRF + Rate Limit + Honeypot
          </div>
        </div>
        <div className="sc-admin-card sc-admin-card-hover">
          <div className="sc-kpi-label">Blocked Attacks (24h / 7d)</div>
          <div className="sc-kpi-value" style={{ color: '#facc15' }}>
            {healthData ? `${healthData.security.blocked24h} / ${healthData.security.blocked7d}` : '--'}
          </div>
          <div className="sc-kpi-sub">Logged in D1 security_events</div>
        </div>
      </div>

      {/* All User-Side Pages Table (Desktop) + Compact Cards (Mobile) */}
      <div className="sc-admin-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.95rem' }}>
          <Activity size={17} color="#22d3ee" />
          <h2 style={{ margin: 0, fontSize: '1.02rem' }}>User-Side Pages &amp; Endpoints Health</h2>
        </div>

        <div className="sc-health-mobile-list">
          {(healthData?.pages || []).map((page) => (
            <div key={page.path} className="sc-health-mobile-row">
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#f8fafc' }}>{page.label}</div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {page.path}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                <span style={{ fontSize: '0.76rem', color: page.latencyMs > 800 ? '#fbbf24' : '#34d399', fontVariantNumeric: 'tabular-nums' }}>
                  {page.latencyMs}ms
                </span>
                <span className={`sc-admin-pill ${page.up ? 'sc-pill-ok' : 'sc-pill-danger'}`}>
                  {page.up ? 'UP' : 'DOWN'} {page.status || 'ERR'}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="sc-admin-table-wrap sc-health-desktop-table">
          <table className="sc-admin-table">
            <thead>
              <tr>
                <th>Page / Endpoint</th>
                <th>Path</th>
                <th>Status</th>
                <th>HTTP</th>
                <th>Latency</th>
              </tr>
            </thead>
            <tbody>
              {(healthData?.pages || []).map((page) => (
                <tr key={page.path}>
                  <td style={{ fontWeight: 600 }}>{page.label}</td>
                  <td style={{ fontFamily: 'monospace', color: '#94a3b8' }}>{page.path}</td>
                  <td>
                    <span className={`sc-admin-pill ${page.up ? 'sc-pill-ok' : 'sc-pill-danger'}`}>
                      {page.up ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                      {page.up ? 'UP' : 'DOWN'}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace' }}>{page.status || 'ERR'}</td>
                  <td
                    style={{
                      fontVariantNumeric: 'tabular-nums',
                      color: page.latencyMs > 800 ? '#fbbf24' : '#34d399',
                    }}
                  >
                    {page.latencyMs} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attack / Security Events Log */}
      <div className="sc-admin-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.6rem',
            marginBottom: '0.95rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Security &amp; Attack Monitor (Last 25 Events)</h2>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {Object.entries(healthData?.security.byType || {}).map(([type, count]) => (
              <span key={type} className="sc-admin-pill sc-status-contacted">
                {type}: {count}
              </span>
            ))}
          </div>
        </div>

        {(healthData?.security.recentEvents || []).length === 0 ? (
          <div style={{ padding: '1.75rem 0', textAlign: 'center', color: '#4ade80' }}>
            <ShieldCheck size={22} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            No attacks or suspicious activity recorded. All endpoints are clean.
          </div>
        ) : (
          <div className="sc-admin-table-wrap">
            <table className="sc-admin-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Event</th>
                  <th>IP Address</th>
                  <th>Path</th>
                  <th>Details</th>
                  <th>Time (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {(healthData?.security.recentEvents || []).map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <span
                        className={`sc-admin-pill ${
                          ev.severity === 'high'
                            ? 'sc-pill-danger'
                            : ev.severity === 'medium'
                            ? 'sc-pill-warn'
                            : 'sc-status-closed'
                        }`}
                      >
                        {ev.severity}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{ev.event_type}</td>
                    <td style={{ fontFamily: 'monospace', color: '#cbd5e1' }}>{ev.ip_address}</td>
                    <td style={{ fontFamily: 'monospace', color: '#94a3b8' }}>{ev.path}</td>
                    <td style={{ color: '#cbd5e1' }}>{ev.details}</td>
                    <td style={{ color: '#94a3b8', whiteSpace: 'nowrap' }}>{ev.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
