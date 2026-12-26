import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ExternalLink,
  Eye,
  Globe,
  Package,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';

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
  features_json?: string;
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

function parseList(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function PackagesManager({
  packages,
  onRefresh,
  notify,
}: {
  packages: PackageRow[];
  onRefresh: () => void;
  notify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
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
        setShowForm(false);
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

  const projectPkgs = packages.filter((p) => p.kind === 'project');
  const carePkgs = packages.filter((p) => p.kind === 'care');

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="sc-hero-banner" style={{ marginBottom: 0 }}>
        <div>
          <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>
            Pricing &amp; Packages Catalog ({packages.length})
          </strong>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Edit prices inline or add new Project &amp; Annual Care tiers synced live to /pricing.
          </div>
        </div>
        <button type="button" className="sc-admin-btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> {showForm ? 'Close Form' : 'New Package'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="sc-admin-card" style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <Package size={17} color="#eab308" /> Create Package
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            <select className="sc-admin-input" value={kind} onChange={(e) => setKind(e.target.value as 'project' | 'care')}>
              <option value="project">One-Time Project Package</option>
              <option value="care">Annual Care Plan</option>
            </select>
            <input className="sc-admin-input" placeholder="Title (e.g. Starter Website)" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <input className="sc-admin-input" placeholder="Price Label (e.g. ₹12,999)" value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} required />
            <input className="sc-admin-input" placeholder="Subtitle (e.g. Typical scope)" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
            <input className="sc-admin-input" placeholder="Badge (e.g. POPULAR)" value={badge} onChange={(e) => setBadge(e.target.value)} />
          </div>
          <input className="sc-admin-input" placeholder="Short Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <textarea className="sc-admin-input" rows={3} placeholder="Features (one per line)" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
          <div>
            <button type="submit" className="sc-admin-btn-primary" disabled={saving}>
              <Plus size={16} /> {saving ? 'Saving...' : 'Save Package'}
            </button>
          </div>
        </form>
      )}

      {[
        { heading: 'One-Time Project Packages', items: projectPkgs },
        { heading: 'Annual Website Care Plans', items: carePkgs },
      ].map((group) => (
        <div key={group.heading} style={{ display: 'grid', gap: '0.85rem' }}>
          <div className="sc-kpi-label" style={{ paddingLeft: '0.2rem' }}>{group.heading}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '0.95rem' }}>
            {group.items.map((pkg) => {
              const feats = parseList(pkg.features_json);
              return (
                <div key={pkg.id} className="sc-admin-card sc-admin-card-hover" style={{ opacity: pkg.is_active ? 1 : 0.58 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', marginBottom: '0.75rem' }}>
                    <div>
                      <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>{pkg.title}</strong>
                      {pkg.badge && (
                        <span className="sc-admin-pill sc-status-quoted" style={{ marginLeft: '0.5rem' }}>
                          {pkg.badge}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="sc-admin-btn-ghost" onClick={() => toggleActive(pkg)}>
                        <Eye size={14} /> {pkg.is_active ? 'Live' : 'Hidden'}
                      </button>
                      <button type="button" className="sc-admin-btn-ghost" style={{ color: '#f87171' }} onClick={() => remove(pkg.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '0.75rem' }}>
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
                  <p style={{ margin: '0 0 0.65rem', fontSize: '0.84rem', color: '#94a3b8' }}>{pkg.description}</p>
                  {feats.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {feats.slice(0, 3).map((f) => (
                        <span key={f} className="sc-admin-pill sc-status-closed" style={{ textTransform: 'none' }}>
                          ✓ {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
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
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [tagline, setTagline] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editTagline, setEditTagline] = useState('');
  const [editHighlights, setEditHighlights] = useState('');
  const [editFeatures, setEditFeatures] = useState('');
  const [updating, setUpdating] = useState(false);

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
          features: featuresText
            .split('\n')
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
        setFeaturesText('');
        setShowForm(false);
        notify('Website added to Work showcase');
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (site: SiteRow) => {
    setEditingId(site.id);
    setEditTitle(site.title);
    setEditCategory(site.category);
    setEditUrl(site.live_url);
    setEditTagline(site.tagline);
    setEditHighlights(parseList(site.highlights_json).join(', '));
    setEditFeatures(parseList(site.features_json || '[]').join('\n'));
  };

  const handleSaveEdit = async (e: React.FormEvent, id: number) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/sites/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          liveUrl: editUrl,
          tagline: editTagline,
          highlights: editHighlights
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          features: editFeatures
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        setEditingId(null);
        notify('Website updated');
        onRefresh();
      }
    } finally {
      setUpdating(false);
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
      <div className="sc-hero-banner" style={{ marginBottom: 0 }}>
        <div>
          <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>
            Live Websites Showcase ({sites.length})
          </strong>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Each website displays its own tailored features &amp; advantages on the user side.
          </div>
        </div>
        <button type="button" className="sc-admin-btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> {showForm ? 'Close Form' : 'Add Website'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="sc-admin-card" style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <Globe size={17} color="#38bdf8" /> Add New Live Website
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
            <input className="sc-admin-input" placeholder="Website Name" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <input className="sc-admin-input" placeholder="Category (e.g. Real Estate)" value={category} onChange={(e) => setCategory(e.target.value)} required />
            <input className="sc-admin-input" type="url" placeholder="https://example.vercel.app/" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} required />
          </div>
          <input className="sc-admin-input" placeholder="Tagline / Short Description" value={tagline} onChange={(e) => setTagline(e.target.value)} required />
          <input className="sc-admin-input" placeholder="Short Tags (comma separated, e.g. Fast Load, Booking Flow)" value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
          <textarea
            className="sc-admin-input"
            rows={3}
            placeholder="Website-Specific Features & Advantages (one per line)"
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
          />
          <div>
            <button type="submit" className="sc-admin-btn-primary" disabled={saving}>
              <Plus size={16} /> {saving ? 'Adding...' : 'Save Website'}
            </button>
          </div>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '0.95rem' }}>
        {sites.map((site) => {
          const tags = parseList(site.highlights_json);
          const features = parseList(site.features_json || '[]');
          const isEditing = editingId === site.id;

          return (
            <div key={site.id} className="sc-admin-card sc-admin-card-hover" style={{ opacity: site.is_active ? 1 : 0.58 }}>
              {isEditing ? (
                <form onSubmit={(e) => handleSaveEdit(e, site.id)} style={{ display: 'grid', gap: '0.65rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#22d3ee' }}>
                    Editing: {site.title}
                  </div>
                  <input className="sc-admin-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Website Name" required />
                  <input className="sc-admin-input" value={editCategory} onChange={(e) => setEditCategory(e.target.value)} placeholder="Category" required />
                  <input className="sc-admin-input" type="url" value={editUrl} onChange={(e) => setEditUrl(e.target.value)} placeholder="https://..." required />
                  <input className="sc-admin-input" value={editTagline} onChange={(e) => setEditTagline(e.target.value)} placeholder="Tagline" required />
                  <input className="sc-admin-input" value={editHighlights} onChange={(e) => setEditHighlights(e.target.value)} placeholder="Tags (comma separated)" />
                  <textarea
                    className="sc-admin-input"
                    rows={4}
                    value={editFeatures}
                    onChange={(e) => setEditFeatures(e.target.value)}
                    placeholder="Website-Specific Features & Advantages (one per line)"
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="sc-admin-btn-primary" disabled={updating}>
                      <Check size={15} /> {updating ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" className="sc-admin-btn-ghost" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.6rem' }}>
                    <div>
                      <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>{site.title}</strong>
                      <div style={{ marginTop: '0.25rem' }}>
                        <span className="sc-admin-pill sc-status-contacted">{site.category}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <button type="button" className="sc-admin-btn-ghost" onClick={() => startEdit(site)} title="Edit website">
                        <Pencil size={14} /> Edit
                      </button>
                      <a href={site.live_url} target="_blank" rel="noreferrer" className="sc-admin-btn-ghost" title="Open live site">
                        <ExternalLink size={14} />
                      </a>
                      <button type="button" className="sc-admin-btn-ghost" onClick={() => toggleActive(site)}>
                        <Eye size={14} /> {site.is_active ? 'Live' : 'Hidden'}
                      </button>
                      <button type="button" className="sc-admin-btn-ghost" style={{ color: '#f87171' }} onClick={() => remove(site.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#38bdf8', fontFamily: 'monospace', marginBottom: '0.45rem', wordBreak: 'break-all' }}>
                    {site.live_url}
                  </div>
                  <p style={{ margin: '0 0 0.7rem', fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.5 }}>{site.tagline}</p>
                  {features.length > 0 && (
                    <ul style={{ margin: '0 0 0.7rem', paddingLeft: '1.1rem', fontSize: '0.8rem', color: '#94a3b8', display: 'grid', gap: '0.25rem' }}>
                      {features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  )}
                  {tags.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {tags.map((t) => (
                        <span key={t} className="sc-admin-pill sc-status-closed">{t}</span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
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
  const [showForm, setShowForm] = useState(false);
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
      setShowForm(false);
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
      <div className="sc-hero-banner" style={{ marginBottom: 0 }}>
        <div>
          <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>
            2027 Indian Festival Theme Engine ({festivals.length} Mapped)
          </strong>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Auto-activates by IST date, or click <strong>Force Preview Live</strong> to test any festival instantly.
          </div>
        </div>
        <button type="button" className="sc-admin-btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> {showForm ? 'Close Form' : 'Custom Festival'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="sc-admin-card" style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <Calendar size={17} color="#eab308" /> Add Custom Festival Theme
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
              <Plus size={16} /> Save Festival
            </button>
          </div>
        </form>
      )}

      <div style={{ display: 'grid', gap: '0.85rem' }}>
        {festivals.map((f) => (
          <div
            key={f.id}
            className="sc-admin-card sc-admin-card-hover"
            style={{
              borderColor: f.is_forced ? '#eab308' : undefined,
              opacity: f.is_enabled ? 1 : 0.6,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.7rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${f.accent_primary}, ${f.accent_secondary})`,
                    display: 'inline-block',
                  }}
                />
                <strong style={{ fontSize: '1rem' }}>{f.name}</strong>
                <span className="sc-admin-pill sc-status-contacted">{f.effect_type}</span>
                {f.is_forced === 1 && (
                  <span className="sc-admin-pill sc-pill-ok">
                    <span className="sc-dot-pulse" /> FORCED LIVE
                  </span>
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
                  <Sparkles size={15} /> {f.is_forced ? 'Forced Live (Clear)' : 'Force Preview Live'}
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
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? reviews : reviews.filter((r) => r.status === filter)),
    [reviews, filter]
  );

  const approved = reviews.filter((r) => r.status === 'approved');
  const avg =
    approved.length > 0
      ? (approved.reduce((s, r) => s + r.rating, 0) / approved.length).toFixed(1)
      : '5.0';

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
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="sc-hero-banner" style={{ marginBottom: 0 }}>
        <div>
          <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>
            Client Reviews Moderation · Avg {avg} ★ ({approved.length} Live)
          </strong>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Only approved reviews are displayed on your public website and counted in the rating.
          </div>
        </div>
        <div className="sc-filter-pills">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`sc-filter-pill ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.toUpperCase()} (
              {tab === 'all' ? reviews.length : reviews.filter((r) => r.status === tab).length})
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.85rem' }}>
        {filtered.length === 0 && (
          <div className="sc-admin-card" style={{ textAlign: 'center', color: '#64748b', padding: '2.25rem' }}>
            No reviews in this view.
          </div>
        )}
        {filtered.map((r) => (
          <div key={r.id} className="sc-admin-card sc-admin-card-hover">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <div>
                <strong>{r.client_name}</strong>{' '}
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>· {r.project_name}</span>
                <span
                  className={`sc-admin-pill ${
                    r.status === 'approved' ? 'sc-pill-ok' : r.status === 'rejected' ? 'sc-status-closed' : 'sc-pill-warn'
                  }`}
                  style={{ marginLeft: '0.6rem' }}
                >
                  {r.status}
                </span>
                <div style={{ display: 'flex', gap: '0.15rem', marginTop: '0.35rem', color: '#facc15' }}>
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
            <p style={{ margin: '0.4rem 0 0', color: '#e2e8f0', lineHeight: 1.55 }}>{r.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
