import { useState } from 'react';
import { Calendar, Check, Eye, Globe, Package, Plus, Sparkles, Star, Trash2, X } from 'lucide-react';

export interface PackageRow {
  id: number;
  kind: 'project' | 'care';
  slug: string;
  title: string;
  price_label: string;
  subtitle: string;
  badge: string;
  description: string;
  features_json: string;
  sort_order: number;
  is_active: number;
}

export interface SiteRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  live_url: string;
  tagline: string;
  highlights_json: string;
  sort_order: number;
  is_active: number;
}

export interface FestivalRow {
  id: number;
  slug: string;
  name: string;
  start_date: string;
  end_date: string;
  banner_text: string;
  effect_type: string;
  accent_primary: string;
  accent_secondary: string;
  is_enabled: number;
  is_forced: number;
}

export interface ReviewRow {
  id: number;
  client_name: string;
  project_name: string;
  rating: number;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

const EFFECT_OPTIONS = [
  'uttarayan',
  'republic',
  'holi',
  'independence',
  'diwali',
  'navratri',
  'ganesh',
  'rakhi',
  'shivratri',
  'christmas',
  'none',
];

export function PackagesManager({
  packages,
  onRefresh,
  notify,
}: {
  packages: PackageRow[];
  onRefresh: () => void;
  notify: (msg: string) => void;
}) {
  const [kind, setKind] = useState<'project' | 'care'>('project');
  const [title, setTitle] = useState('');
  const [priceLabel, setPriceLabel] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badge, setBadge] = useState('');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/packages', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          title,
          priceLabel,
          subtitle,
          badge,
          description,
          features: featuresText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        setTitle('');
        setPriceLabel('');
        setSubtitle('');
        setBadge('');
        setDescription('');
        setFeaturesText('');
        notify('Package added');
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (pkg: PackageRow) => {
    await fetch(`/api/admin/packages/${pkg.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: pkg.is_active !== 1 }),
    });
    notify(pkg.is_active === 1 ? 'Package hidden' : 'Package activated');
    onRefresh();
  };

  const updatePrice = async (pkg: PackageRow, nextPrice: string, nextSub: string) => {
    await fetch(`/api/admin/packages/${pkg.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceLabel: nextPrice, subtitle: nextSub }),
    });
    notify('Package updated');
    onRefresh();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this package?')) return;
    await fetch(`/api/admin/packages/${id}`, { method: 'DELETE', credentials: 'include' });
    notify('Package deleted');
    onRefresh();
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <form onSubmit={handleAdd} className="sc-admin-card" style={{ display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
          <Package size={17} /> Add New Package
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
          <select className="sc-admin-input" value={kind} onChange={(e) => setKind(e.target.value as 'project' | 'care')}>
            <option value="project">One-Time Project Package</option>
            <option value="care">Annual Care Plan</option>
          </select>
          <input className="sc-admin-input" placeholder="Package Title (e.g. Starter Website)" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="sc-admin-input" placeholder="Price Label (e.g. ₹12,999 or Custom quote)" value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} required />
          <input className="sc-admin-input" placeholder="Subtitle (e.g. Typical scope / ~₹999/mo)" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          <input className="sc-admin-input" placeholder="Badge (optional, e.g. POPULAR)" value={badge} onChange={(e) => setBadge(e.target.value)} />
        </div>
        <input className="sc-admin-input" placeholder="Short Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
        <textarea className="sc-admin-input" rows={3} placeholder="Features (one per line)" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
        <div>
          <button type="submit" className="sc-admin-btn-primary" disabled={saving}>
            <Plus size={16} /> {saving ? 'Saving...' : 'Add Package'}
          </button>
        </div>
      </form>

      <div style={{ display: 'grid', gap: '0.85rem' }}>
        {packages.map((pkg) => (
          <div key={pkg.id} className="sc-admin-card" style={{ opacity: pkg.is_active ? 1 : 0.6 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.65rem' }}>
              <div>
                <span className="sc-admin-pill sc-status-quoted" style={{ marginRight: '0.5rem' }}>{pkg.kind}</span>
                <strong>{pkg.title}</strong>
                {pkg.badge && <span className="sc-admin-pill sc-status-new" style={{ marginLeft: '0.5rem' }}>{pkg.badge}</span>}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="sc-admin-btn-ghost" onClick={() => toggleActive(pkg)}>
                  <Eye size={15} /> {pkg.is_active ? 'Visible' : 'Hidden'}
                </button>
                <button type="button" className="sc-admin-btn-ghost" style={{ color: '#f87171' }} onClick={() => remove(pkg.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <input
                className="sc-admin-input"
                defaultValue={pkg.price_label}
                onBlur={(e) => {
                  if (e.target.value !== pkg.price_label) updatePrice(pkg, e.target.value, pkg.subtitle);
                }}
              />
              <input
                className="sc-admin-input"
                defaultValue={pkg.subtitle}
                placeholder="Subtitle"
                onBlur={(e) => {
                  if (e.target.value !== pkg.subtitle) updatePrice(pkg, pkg.price_label, e.target.value);
                }}
              />
            </div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{pkg.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SitesManager({
  sites,
  onRefresh,
  notify,
}: {
  sites: SiteRow[];
  onRefresh: () => void;
  notify: (msg: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [tagline, setTagline] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/sites', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          liveUrl,
          tagline,
          highlights: highlightsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        setTitle('');
        setCategory('');
        setLiveUrl('');
        setTagline('');
        setHighlightsText('');
        notify('Website added to Work showcase');
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (site: SiteRow) => {
    await fetch(`/api/admin/sites/${site.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: site.is_active !== 1 }),
    });
    notify(site.is_active === 1 ? 'Website hidden' : 'Website visible');
    onRefresh();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this website from showcase?')) return;
    await fetch(`/api/admin/sites/${id}`, { method: 'DELETE', credentials: 'include' });
    notify('Website removed');
    onRefresh();
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <form onSubmit={handleAdd} className="sc-admin-card" style={{ display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
          <Globe size={17} /> Add New Live Website
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
          <input className="sc-admin-input" placeholder="Website Name" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="sc-admin-input" placeholder="Category (e.g. Real Estate)" value={category} onChange={(e) => setCategory(e.target.value)} required />
          <input className="sc-admin-input" type="url" placeholder="https://example.vercel.app/" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} required />
        </div>
        <input className="sc-admin-input" placeholder="Tagline / Short Description" value={tagline} onChange={(e) => setTagline(e.target.value)} required />
        <input className="sc-admin-input" placeholder="Highlights (comma separated, e.g. Fast Load, Booking Flow, Mobile UI)" value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
        <div>
          <button type="submit" className="sc-admin-btn-primary" disabled={saving}>
            <Plus size={16} /> {saving ? 'Adding...' : 'Add Website'}
          </button>
        </div>
      </form>

      <div style={{ display: 'grid', gap: '0.85rem' }}>
        {sites.map((site) => (
          <div key={site.id} className="sc-admin-card" style={{ opacity: site.is_active ? 1 : 0.6 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div>
                <strong>{site.title}</strong>{' '}
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>· {site.category}</span>
                <div style={{ fontSize: '0.82rem', color: '#60a5fa', marginTop: '0.2rem' }}>{site.live_url}</div>
                <div style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '0.35rem' }}>{site.tagline}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <button type="button" className="sc-admin-btn-ghost" onClick={() => toggleActive(site)}>
                  <Eye size={15} /> {site.is_active ? 'Visible' : 'Hidden'}
                </button>
                <button type="button" className="sc-admin-btn-ghost" style={{ color: '#f87171' }} onClick={() => remove(site.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FestivalsManager({
  festivals,
  onRefresh,
  notify,
}: {
  festivals: FestivalRow[];
  onRefresh: () => void;
  notify: (msg: string) => void;
}) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('2027-01-01');
  const [endDate, setEndDate] = useState('2027-01-01');
  const [bannerText, setBannerText] = useState('');
  const [effectType, setEffectType] = useState('diwali');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/festivals', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, startDate, endDate, bannerText, effectType }),
    });
    if (res.ok) {
      setName('');
      setBannerText('');
      notify('Festival added');
      onRefresh();
    }
  };

  const patchFestival = async (id: number, body: Record<string, unknown>, msg: string) => {
    await fetch(`/api/admin/festivals/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    notify(msg);
    onRefresh();
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <form onSubmit={handleAdd} className="sc-admin-card" style={{ display: 'grid', gap: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
          <Calendar size={17} /> Add Custom Festival Theme
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <input className="sc-admin-input" placeholder="Festival Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className="sc-admin-input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          <input className="sc-admin-input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          <select className="sc-admin-input" value={effectType} onChange={(e) => setEffectType(e.target.value)}>
            {EFFECT_OPTIONS.map((eff) => (
              <option key={eff} value={eff}>{eff.toUpperCase()}</option>
            ))}
          </select>
        </div>
        <input className="sc-admin-input" placeholder="Banner Greeting Text" value={bannerText} onChange={(e) => setBannerText(e.target.value)} required />
        <div>
          <button type="submit" className="sc-admin-btn-primary">
            <Plus size={16} /> Add Festival
          </button>
        </div>
      </form>

      <div style={{ display: 'grid', gap: '0.85rem' }}>
        {festivals.map((f) => (
          <div
            key={f.id}
            className="sc-admin-card"
            style={{ borderColor: f.is_forced ? '#eab308' : '#1e293b', opacity: f.is_enabled ? 1 : 0.65 }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.65rem' }}>
              <div>
                <strong>{f.name}</strong>{' '}
                <span className="sc-admin-pill sc-status-contacted" style={{ marginLeft: '0.4rem' }}>{f.effect_type}</span>
                {f.is_forced === 1 && (
                  <span className="sc-admin-pill sc-status-won" style={{ marginLeft: '0.4rem' }}>FORCED LIVE</span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={f.is_forced ? 'sc-admin-btn-primary' : 'sc-admin-btn-ghost'}
                  onClick={() =>
                    patchFestival(
                      f.id,
                      { isForced: f.is_forced !== 1 },
                      f.is_forced === 1 ? 'Switched back to date schedule' : `${f.name} forced live!`
                    )
                  }
                >
                  <Sparkles size={15} /> {f.is_forced ? 'Forced Live (Click to Clear)' : 'Force Preview Live'}
                </button>
                <button
                  type="button"
                  className="sc-admin-btn-ghost"
                  onClick={() => patchFestival(f.id, { isEnabled: f.is_enabled !== 1 }, 'Updated')}
                >
                  {f.is_enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem' }}>
              <input
                type="date"
                className="sc-admin-input"
                defaultValue={f.start_date}
                onBlur={(e) => {
                  if (e.target.value !== f.start_date) patchFestival(f.id, { startDate: e.target.value }, 'Start date updated');
                }}
              />
              <input
                type="date"
                className="sc-admin-input"
                defaultValue={f.end_date}
                onBlur={(e) => {
                  if (e.target.value !== f.end_date) patchFestival(f.id, { endDate: e.target.value }, 'End date updated');
                }}
              />
              <input
                className="sc-admin-input"
                defaultValue={f.banner_text}
                onBlur={(e) => {
                  if (e.target.value !== f.banner_text) patchFestival(f.id, { bannerText: e.target.value }, 'Banner updated');
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewsManager({
  reviews,
  onRefresh,
  notify,
}: {
  reviews: ReviewRow[];
  onRefresh: () => void;
  notify: (msg: string) => void;
}) {
  const setStatus = async (id: number, status: 'approved' | 'rejected') => {
    await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    notify(`Review ${status}`);
    onRefresh();
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this review?')) return;
    await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE', credentials: 'include' });
    notify('Review deleted');
    onRefresh();
  };

  return (
    <div style={{ display: 'grid', gap: '0.85rem' }}>
      {reviews.length === 0 && (
        <div className="sc-admin-card" style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
          No customer reviews submitted yet.
        </div>
      )}
      {reviews.map((r) => (
        <div key={r.id} className="sc-admin-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div>
              <strong>{r.client_name}</strong>{' '}
              <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>· {r.project_name}</span>
              <span
                className={`sc-admin-pill ${
                  r.status === 'approved' ? 'sc-status-won' : r.status === 'rejected' ? 'sc-status-closed' : 'sc-status-quoted'
                }`}
                style={{ marginLeft: '0.6rem' }}
              >
                {r.status}
              </span>
              <div style={{ display: 'flex', gap: '0.15rem', marginTop: '0.3rem', color: '#facc15' }}>
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} size={14} fill="#facc15" />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {r.status !== 'approved' && (
                <button type="button" className="sc-admin-btn-primary" style={{ padding: '0.45rem 0.75rem' }} onClick={() => setStatus(r.id, 'approved')}>
                  <Check size={15} /> Approve
                </button>
              )}
              {r.status !== 'rejected' && (
                <button type="button" className="sc-admin-btn-ghost" onClick={() => setStatus(r.id, 'rejected')}>
                  <X size={15} /> Hide
                </button>
              )}
              <button type="button" className="sc-admin-btn-ghost" style={{ color: '#f87171' }} onClick={() => remove(r.id)}>
                <Trash2 size={15} />
              </button>
            </div>
          </div>
          <p style={{ margin: '0.4rem 0 0', color: '#e2e8f0', lineHeight: 1.5 }}>{r.message}</p>
        </div>
      ))}
    </div>
  );
}
