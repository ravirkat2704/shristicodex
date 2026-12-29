import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calculator, Check } from 'lucide-react';

const BASE_SCOPES = [
  { id: 'website', label: 'Business Website', min: 15000, max: 35000, weeks: '2–3 weeks' },
  { id: 'ecommerce', label: 'E-Commerce Store', min: 30000, max: 85000, weeks: '4–6 weeks' },
  { id: 'webapp', label: 'Custom Web App / CRM', min: 40000, max: 100000, weeks: '5–8 weeks' },
] as const;

const ADDONS = [
  { id: 'multilang', label: 'EN / GU / HI Multi-Language', add: 5000 },
  { id: 'admin', label: 'Private Admin Panel + D1 DB', add: 10000 },
  { id: 'seo', label: 'SEO + Schema + Analytics Setup', add: 3500 },
  { id: 'festivals', label: '2027 Festival Theme Engine', add: 3000 },
] as const;

export function ScopeEstimator() {
  const [baseId, setBaseId] = useState<(typeof BASE_SCOPES)[number]['id']>('website');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const base = BASE_SCOPES.find((b) => b.id === baseId) ?? BASE_SCOPES[0];

  const { totalMin, totalMax, summaryParam } = useMemo(() => {
    const addonTotal = selectedAddons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found ? found.add : 0);
    }, 0);
    const addonNames = selectedAddons
      .map((id) => ADDONS.find((a) => a.id === id)?.label)
      .filter(Boolean)
      .join(', ');
    return {
      totalMin: base.min + addonTotal,
      totalMax: base.max + addonTotal,
      summaryParam: addonNames ? `${base.label} + ${addonNames}` : base.label,
    };
  }, [base, selectedAddons]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="card-light"
      style={{
        padding: '28px',
        marginBottom: '40px',
        border: '1px solid var(--line-light)',
        background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.06), rgba(34, 211, 238, 0.05)), var(--bg-card)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          gap: '24px',
          alignItems: 'center',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.74rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              color: 'var(--accent-cyan)',
              marginBottom: '8px',
            }}
          >
            <Calculator size={14} /> Quick Scope Estimator
          </span>
          <h3 style={{ fontSize: '1.35rem', marginBottom: '12px' }}>
            Plan your budget before we talk
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
            {BASE_SCOPES.map((item) => {
              const active = item.id === baseId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBaseId(item.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '999px',
                    border: active ? '1px solid transparent' : '1px solid var(--line-light)',
                    background: active ? 'var(--grad-brand)' : 'var(--bg-paper)',
                    color: active ? '#ffffff' : 'var(--text-primary)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '8px' }}>
            {ADDONS.map((addon) => {
              const checked = selectedAddons.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  onClick={() => toggleAddon(addon.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: checked ? '1px solid var(--accent-cyan)' : '1px solid var(--line-light)',
                    background: checked ? 'rgba(34, 211, 238, 0.1)' : 'var(--bg-paper)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    {checked && <Check size={13} style={{ color: 'var(--accent-cyan)' }} />}
                    {addon.label}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
                    +₹{(addon.add / 1000).toFixed(1).replace('.0', '')}k
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: '22px',
            borderRadius: '14px',
            background: 'var(--bg-paper)',
            border: '1px solid var(--line-light)',
          }}
        >
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Estimated Investment Range
          </div>
          <div
            style={{
              fontSize: 'clamp(1.65rem, 3vw, 2.15rem)',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              margin: '6px 0',
              color: 'var(--text-primary)',
            }}
          >
            ₹{totalMin.toLocaleString('en-IN')} – ₹{totalMax.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Typical delivery: <strong style={{ color: 'var(--text-primary)' }}>{base.weeks}</strong> · Final quote confirmed after discovery call.
          </div>
          <Link
            to={`/quote?plan=${encodeURIComponent(summaryParam)}`}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            Lock This Estimate &amp; Request Quote <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
