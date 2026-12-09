'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';

const VIEW_TITLES = { overview: 'Overview', vehicles: 'My Vehicles', settings: 'Settings' };

export default function Dashboard() {
  const { token, checking } = useAuth();
  const [activeView, setActiveView] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [vehicles, setVehicles] = useState([]);
  const [recentScans, setRecentScans] = useState([]);
  const [form, setForm] = useState({ vehicle_number: '', vehicle_type: '', model: '' });
  const [editingId, setEditingId] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [scanLogs, setScanLogs] = useState({});
  const [loadingScans, setLoadingScans] = useState(false);
  const [copied, setCopied] = useState(false);

  const [profile, setProfile] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: '', phone: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const fetchVehicles = async () => {
    const res = await fetch('http://localhost:5000/api/vehicles', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setVehicles(data);
  };

  const fetchRecentScans = async () => {
    const res = await fetch('http://localhost:5000/api/vehicles/recent-scans', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setRecentScans(await res.json());
  };

  const fetchProfile = async () => {
    const res = await fetch('http://localhost:5000/api/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setProfile(data);
      setProfileForm({ full_name: data.full_name, phone: data.phone });
    }
  };

  useEffect(() => {
    if (token) {
      fetchVehicles();
      fetchRecentScans();
      fetchProfile();
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const url = editingId
      ? `http://localhost:5000/api/vehicles/${editingId}`
      : 'http://localhost:5000/api/vehicles';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setForm({ vehicle_number: '', vehicle_type: '', model: '' });
      setEditingId(null);
      fetchVehicles();
    } else {
      alert(data.error);
    }
    setLoading(false);
  };

  const startEdit = (v) => {
    setEditingId(v.id);
    setForm({ vehicle_number: v.vehicle_number, vehicle_type: v.vehicle_type, model: v.model });
    setActiveView('vehicles');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ vehicle_number: '', vehicle_type: '', model: '' });
  };

  const deleteVehicle = async (id) => {
    if (!confirm('Ye vehicle delete karna hai? Iska QR bhi kaam nahi karega.')) return;
    const res = await fetch(`http://localhost:5000/api/vehicles/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchVehicles();
  };

  const generateQR = async (v) => {
    const res = await fetch('http://localhost:5000/api/qr/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ vehicle_id: v.id }),
    });
    const data = await res.json();
    if (res.ok) {
      setQrData({ ...data, vehicle: v });
      setTimeout(() => {
        document.getElementById('qr-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } else {
      alert(data.error);
    }
  };

  const toggleScans = async (v) => {
    if (expandedId === v.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(v.id);
    if (!scanLogs[v.id]) {
      setLoadingScans(true);
      try {
        const res = await fetch(`http://localhost:5000/api/vehicles/${v.id}/scans`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setScanLogs((prev) => ({ ...prev, [v.id]: res.ok ? data : [] }));
      } catch (err) {
        setScanLogs((prev) => ({ ...prev, [v.id]: [] }));
      } finally {
        setLoadingScans(false);
      }
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(qrData.scanUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // clipboard unavailable — ignore silently
    }
  };

  const printQR = () => {
    if (!qrData) return;
    const win = window.open('', '_blank', 'width=420,height=560');
    if (!win) return;
    win.document.write(`
      <html>
        <head><title>RabtaQR — ${qrData.vehicle?.vehicle_number || ''}</title></head>
        <body style="text-align:center;font-family:sans-serif;padding:36px;">
          <h2 style="margin-bottom:4px;">${qrData.vehicle?.vehicle_number || ''}</h2>
          <p style="color:#666;margin-top:0;">${qrData.vehicle?.model || ''}</p>
          <img src="${qrData.qrImage}" style="width:260px;height:260px;" />
          <p style="font-family:monospace;font-size:11px;color:#999;">${qrData.scanUrl}</p>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSavedMsg('');
    try {
      const res = await fetch('http://localhost:5000/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data);
        setProfileSavedMsg('✅ Profile update ho gaya.');
      } else {
        alert(data.error || 'Update fail hua');
      }
    } catch (err) {
      alert('Server se connect nahi ho saka');
    } finally {
      setProfileSaving(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const goToVehicles = () => setActiveView('vehicles');

  if (checking) {
    return (
      <>
        <style jsx global>{DASH_STYLES}</style>
        <div className="rabtaqr-dash">
          <div className="dash-loading">Checking login…</div>
        </div>
      </>
    );
  }
  if (!token) return null;

  const totalVehicles = vehicles.length;
  const activeQR = vehicles.filter((v) => v.qr_token && v.qr_status === 'active').length;
  const totalScans = vehicles.reduce((sum, v) => sum + (v.scan_count || 0), 0);

  const filteredVehicles = vehicles.filter(
    (v) =>
      v.vehicle_number?.toLowerCase().includes(search.toLowerCase()) ||
      v.model?.toLowerCase().includes(search.toLowerCase())
  );

  const initials = profile?.full_name
    ? profile.full_name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '…';
  const firstName = profile?.full_name ? profile.full_name.trim().split(/\s+/)[0] : '';

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
      <link rel="preconnect" href="https://api.fontshare.com" />
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <link href="https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap" rel="stylesheet" />
      <link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet" />

      <style jsx global>{DASH_STYLES}</style>

      <div className="rabtaqr-dash">
        <div className="dash-shell">
          {/* Sidebar */}
          <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
            <Link href="/" className="dash-sidebar-brand">
              <img src="/assets/rabtaqr-icon.png" alt="RabtaQR" />
              <span>Rabta<em>QR</em></span>
            </Link>
            <nav className="dash-nav-list">
              <button
                className={`dash-nav-item ${activeView === 'overview' ? 'active' : ''}`}
                onClick={() => { setActiveView('overview'); setSidebarOpen(false); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <rect x="3" y="3" width="8" height="8" rx="1.5" />
                  <rect x="13" y="3" width="8" height="5" rx="1.5" />
                  <rect x="13" y="10" width="8" height="11" rx="1.5" />
                  <rect x="3" y="13" width="8" height="8" rx="1.5" />
                </svg>
                Overview
              </button>
              <button
                className={`dash-nav-item ${activeView === 'vehicles' ? 'active' : ''}`}
                onClick={() => { setActiveView('vehicles'); setSidebarOpen(false); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13" />
                  <path d="M3 13v4a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-4" />
                  <circle cx="7" cy="17" r="1.3" />
                  <circle cx="17" cy="17" r="1.3" />
                </svg>
                My Vehicles
              </button>
              <button
                className={`dash-nav-item ${activeView === 'settings' ? 'active' : ''}`}
                onClick={() => { setActiveView('settings'); setSidebarOpen(false); }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.04 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.35a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.65 15 1.7 1.7 0 0 0 3.09 14H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.65 1.7 1.7 0 0 0 10.04 3.09V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.65a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.35 9a1.7 1.7 0 0 0 1.56 1.04H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z" />
                </svg>
                Settings
              </button>
            </nav>
          </aside>
          {sidebarOpen && <div className="dash-sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

          {/* Content */}
          <div className="dash-content">
            <header className="dash-topbar">
              <div className="dash-topbar-left">
                <button className="dash-hamburger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </button>
                <h1>{VIEW_TITLES[activeView]}</h1>
              </div>

              <div className="dash-user-menu">
                <button className="dash-avatar-btn" onClick={() => setMenuOpen((v) => !v)} aria-label="Account menu">
                  <span className="dash-avatar">{initials}</span>
                </button>
                {menuOpen && (
                  <>
                    <div className="dash-menu-overlay" onClick={() => setMenuOpen(false)} />
                    <div className="dash-dropdown">
                      <div className="dash-dropdown-header">
                        <span className="dash-avatar dash-avatar-lg">{initials}</span>
                        <div>
                          <div className="dash-dropdown-name">{profile?.full_name || '…'}</div>
                          <div className="dash-dropdown-email">{profile?.email || ''}</div>
                        </div>
                      </div>
                      <button
                        className="dash-dropdown-item"
                        onClick={() => { setActiveView('settings'); setMenuOpen(false); }}
                      >
                        Settings
                      </button>
                      <button className="dash-dropdown-item dash-dropdown-danger" onClick={logout}>
                        Log out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </header>

            <main className="dash-main">
              {/* ===== OVERVIEW ===== */}
              {activeView === 'overview' && (
                <>
                  <div className="dash-head">
                    <span className="eyebrow">Your account</span>
                    <h2 className="dash-greeting">Welcome back{firstName ? `, ${firstName}` : ''}</h2>
                  </div>

                  <div className="dash-stats">
                    <div className="dash-stat">
                      <div className="dash-stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13" />
                          <path d="M3 13v4a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-4" />
                          <circle cx="7" cy="17" r="1.3" />
                          <circle cx="17" cy="17" r="1.3" />
                        </svg>
                      </div>
                      <div className="dash-stat-num">{totalVehicles}</div>
                      <div className="dash-stat-label">Vehicles</div>
                    </div>
                    <div className="dash-stat">
                      <div className="dash-stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <rect x="3" y="3" width="7" height="7" rx="1" />
                          <rect x="14" y="3" width="7" height="7" rx="1" />
                          <rect x="3" y="14" width="7" height="7" rx="1" />
                          <path d="M14 14h3v3h-3zM20 14v7M14 20h7" />
                        </svg>
                      </div>
                      <div className="dash-stat-num">{activeQR}</div>
                      <div className="dash-stat-label">Active QR tags</div>
                    </div>
                    <div className="dash-stat">
                      <div className="dash-stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </div>
                      <div className="dash-stat-num">{totalScans}</div>
                      <div className="dash-stat-label">Total scans</div>
                    </div>
                  </div>

                  <div className="dash-card">
                    <div className="dash-card-head-row">
                      <h2>Recent activity</h2>
                      <button className="btn btn-outline btn-sm" onClick={goToVehicles}>Add a vehicle</button>
                    </div>
                    {recentScans.length === 0 ? (
                      <p className="dash-empty">Abhi tak koi scan nahi hua.</p>
                    ) : (
                      <ul className="dash-feed">
                        {recentScans.map((s, i) => (
                          <li key={i}>
                            <span className="dash-feed-dot" />
                            <div>
                              <div><b>{s.vehicle_number}</b> scan hui</div>
                              <div className="dash-feed-time">{new Date(s.scanned_at).toLocaleString()}</div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}

              {/* ===== MY VEHICLES ===== */}
              {activeView === 'vehicles' && (
                <>
                  <div className="dash-card">
                    <h2>{editingId ? 'Edit vehicle' : 'Add a vehicle'}</h2>
                    <form onSubmit={handleSubmit} className="dash-form">
                      <label>
                        Vehicle number
                        <input
                          placeholder="e.g. LEA-1234"
                          required
                          value={form.vehicle_number}
                          onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })}
                        />
                      </label>
                      <label>
                        Vehicle type
                        <input
                          placeholder="Car / Bike"
                          required
                          value={form.vehicle_type}
                          onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
                        />
                      </label>
                      <label>
                        Model
                        <input
                          placeholder="e.g. Honda Civic"
                          required
                          value={form.model}
                          onChange={(e) => setForm({ ...form, model: e.target.value })}
                        />
                      </label>
                      <div className="dash-form-actions">
                        <button type="submit" className="btn btn-brass" disabled={loading}>
                          {loading ? 'Saving…' : editingId ? 'Update vehicle' : 'Add vehicle'}
                        </button>
                        {editingId && (
                          <button type="button" onClick={cancelEdit} className="btn btn-outline">
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  <div className="dash-section-head">
                    <span className="eyebrow">Fleet</span>
                    <h2>My vehicles</h2>
                  </div>

                  {vehicles.length === 0 && (
                    <p className="dash-empty">Koi vehicle nahi hai abhi — upar se ek add karein.</p>
                  )}

                  {vehicles.length > 0 && (
                    <input
                      className="dash-search"
                      placeholder="Search by number or model…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  )}

                  <div className="dash-vehicle-list">
                    {filteredVehicles.map((v) => (
                      <div key={v.id} className="dash-vehicle-wrap">
                        <div className={`dash-vehicle ${expandedId === v.id ? 'dash-vehicle-open' : ''}`}>
                          <div className="dash-vehicle-info">
                            <b>{v.vehicle_number}</b>
                            <span className="dash-vehicle-meta"> — {v.vehicle_type}, {v.model}</span>
                            {v.qr_token && v.qr_status === 'active' && (
                              <span className="dash-badge">QR Active</span>
                            )}
                            {v.qr_token && v.qr_status !== 'active' && (
                              <span className="dash-badge dash-badge-off">QR Deactivated</span>
                            )}
                          </div>
                          <div className="dash-vehicle-actions">
                            <button onClick={() => startEdit(v)} className="btn btn-ghost btn-sm">Edit</button>
                            <button onClick={() => deleteVehicle(v.id)} className="btn btn-danger btn-sm">Delete</button>
                            {v.qr_token && (
                              <button onClick={() => toggleScans(v)} className="btn btn-ghost btn-sm">
                                {expandedId === v.id ? 'Hide activity' : 'Activity'}
                              </button>
                            )}
                            <button onClick={() => generateQR(v)} className="btn btn-brass btn-sm">
                              {v.qr_token ? 'View QR' : 'Generate QR'}
                            </button>
                          </div>
                        </div>

                        {expandedId === v.id && (
                          <div className="dash-activity">
                            {loadingScans && !scanLogs[v.id] ? (
                              <p className="dash-activity-empty">Loading…</p>
                            ) : scanLogs[v.id] && scanLogs[v.id].length > 0 ? (
                              <ul>
                                {scanLogs[v.id].map((s, i) => (
                                  <li key={i}>{new Date(s.scanned_at).toLocaleString()}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="dash-activity-empty">Abhi tak koi scan nahi hua.</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    {vehicles.length > 0 && filteredVehicles.length === 0 && (
                      <p className="dash-empty">Search se koi vehicle nahi mili.</p>
                    )}
                  </div>

                  {qrData && (
                    <div className="dash-qr-card" id="qr-panel">
                      <span className="eyebrow">Ready</span>
                      <h3>{qrData.vehicle?.vehicle_number || 'QR tag'}</h3>
                      {qrData.vehicle?.model && <p className="dash-qr-sub">{qrData.vehicle.model}</p>}
                      <img src={qrData.qrImage} alt="QR Code" />
                      <p className="dash-qr-url">{qrData.scanUrl}</p>
                      <div className="dash-qr-actions">
                        <button onClick={copyLink} className="btn btn-outline btn-sm">
                          {copied ? 'Copied!' : 'Copy link'}
                        </button>
                        <button onClick={printQR} className="btn btn-outline btn-sm">Print</button>
                        <a href={qrData.qrImage} download={`rabtaqr-${qrData.token}.png`}>
                          <button className="btn btn-ink btn-sm">Download</button>
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ===== SETTINGS ===== */}
              {activeView === 'settings' && (
                <div className="dash-card">
                  <h2>Profile settings</h2>
                  {profile ? (
                    <form onSubmit={saveProfile} className="dash-form">
                      <label>
                        Full name
                        <input
                          required
                          value={profileForm.full_name}
                          onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                        />
                      </label>
                      <label>
                        Email
                        <input value={profile.email} disabled />
                      </label>
                      <label>
                        Phone
                        <input
                          required
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        />
                      </label>
                      <p className="dash-profile-note">Email badalne ke liye support se raabta karein.</p>
                      {profileSavedMsg && <div className="dash-saved-msg">{profileSavedMsg}</div>}
                      <div className="dash-form-actions">
                        <button type="submit" className="btn btn-brass" disabled={profileSaving}>
                          {profileSaving ? 'Saving…' : 'Save changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="dash-empty">Loading profile…</p>
                  )}
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}

const DASH_STYLES = `
  :root{
    --ink:#180B33; --ink-soft:#241246; --paper:#FAF7FF; --paper-dim:#F1E7FF;
    --brass:#8F3CFC; --brass-light:#B27CFF; --brass-deep:#44159B;
    --teal:#5B3FD6; --teal-light:#B23FD6;
    --text:#1E1533; --muted:#655D7A; --muted-on-ink:#BBA9E0;
    --line:rgba(30,21,51,0.12); --line-on-ink:rgba(255,255,255,0.14);
    --font-display:'Clash Display','General Sans',-apple-system,sans-serif;
    --font-body:'General Sans',-apple-system,sans-serif;
    --font-mono:'IBM Plex Mono',monospace;
  }
  .rabtaqr-dash *{box-sizing:border-box;}
  .rabtaqr-dash{
    min-height:100vh;
    background:var(--paper);
    font-family:var(--font-body);
    color:var(--text);
    -webkit-font-smoothing:antialiased;
  }
  .rabtaqr-dash a{text-decoration:none;color:inherit;}
  .rabtaqr-dash .dash-loading{
    min-height:100vh;display:flex;align-items:center;justify-content:center;color:var(--muted);
  }

  .rabtaqr-dash .dash-shell{display:flex;min-height:100vh;}

  /* ---- Sidebar ---- */
  .rabtaqr-dash .dash-sidebar{
    width:240px;flex:none;background:var(--ink);color:#fff;
    padding:22px 14px;display:flex;flex-direction:column;gap:4px;
  }
  .rabtaqr-dash .dash-sidebar-brand{
    display:flex;align-items:center;gap:9px;padding:0 10px;margin-bottom:26px;
    font-family:var(--font-display);font-weight:600;font-size:17px;color:#fff;
  }
  .rabtaqr-dash .dash-sidebar-brand img{height:24px;width:auto;}
  .rabtaqr-dash .dash-sidebar-brand em{
    font-style:normal;
    background:linear-gradient(120deg,#B27CFF 0%,#fff 100%);
    -webkit-background-clip:text;background-clip:text;color:transparent;
  }
  .rabtaqr-dash .dash-nav-list{display:flex;flex-direction:column;gap:3px;}
  .rabtaqr-dash .dash-nav-item{
    display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:12px;
    background:none;border:none;color:var(--muted-on-ink);font-size:14px;font-weight:500;
    cursor:pointer;width:100%;text-align:left;
    transition:background .15s ease, color .15s ease;
    font-family:var(--font-body);
  }
  .rabtaqr-dash .dash-nav-item svg{width:18px;height:18px;flex:none;}
  .rabtaqr-dash .dash-nav-item:hover{background:rgba(255,255,255,0.06);color:#fff;}
  .rabtaqr-dash .dash-nav-item.active{background:rgba(139,63,252,0.22);color:#fff;}

  .rabtaqr-dash .dash-sidebar-overlay{display:none;}

  @media (max-width: 900px){
    .rabtaqr-dash .dash-sidebar{
      position:fixed;top:0;left:0;bottom:0;z-index:55;
      transform:translateX(-100%);transition:transform .25s ease;
      box-shadow:0 0 40px rgba(0,0,0,0.4);
    }
    .rabtaqr-dash .dash-sidebar.open{transform:translateX(0);}
    .rabtaqr-dash .dash-sidebar-overlay{
      display:block;position:fixed;inset:0;background:rgba(24,11,51,0.5);z-index:50;
    }
    .rabtaqr-dash .dash-hamburger{display:flex !important;}
  }

  /* ---- Content / topbar ---- */
  .rabtaqr-dash .dash-content{flex:1;min-width:0;}
  .rabtaqr-dash .dash-topbar{
    position:sticky;top:0;z-index:30;
    background:rgba(250,247,255,0.9);backdrop-filter:blur(10px);
    border-bottom:1px solid var(--line);
    padding:0 28px;height:66px;
    display:flex;align-items:center;justify-content:space-between;
  }
  .rabtaqr-dash .dash-topbar-left{display:flex;align-items:center;gap:14px;}
  .rabtaqr-dash .dash-hamburger{
    display:none;background:none;border:none;padding:4px;cursor:pointer;color:var(--ink);
  }
  .rabtaqr-dash .dash-hamburger svg{width:20px;height:20px;}
  .rabtaqr-dash .dash-topbar h1{font-family:var(--font-display);font-weight:600;font-size:18px;color:var(--ink);margin:0;}

  .rabtaqr-dash .dash-main{max-width:820px;margin:0 auto;padding:36px 28px 80px;}
  .rabtaqr-dash .dash-head{margin-bottom:22px;}
  .rabtaqr-dash .dash-greeting{font-family:var(--font-display);font-weight:600;font-size:26px;margin:0;color:var(--ink);}
  .rabtaqr-dash .dash-section-head{margin:36px 0 16px;}

  .rabtaqr-dash .eyebrow{
    font-family:var(--font-mono);font-size:12px;letter-spacing:0.12em;text-transform:uppercase;
    color:var(--brass-deep);display:inline-flex;align-items:center;gap:7px;margin-bottom:8px;
  }
  .rabtaqr-dash .eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--brass);}
  .rabtaqr-dash h2{font-family:var(--font-display);font-weight:600;font-size:19px;margin:0;color:var(--ink);}
  .rabtaqr-dash h3{font-family:var(--font-display);font-weight:600;font-size:19px;margin:0 0 4px;color:var(--ink);}

  /* ---- Avatar + dropdown ---- */
  .rabtaqr-dash .dash-user-menu{position:relative;z-index:41;}
  .rabtaqr-dash .dash-avatar-btn{background:none;border:none;padding:0;cursor:pointer;border-radius:50%;}
  .rabtaqr-dash .dash-avatar{
    width:38px;height:38px;border-radius:50%;flex:none;
    background:linear-gradient(135deg,#8F3CFC 0%,#5B3FD6 100%);
    color:#fff;display:flex;align-items:center;justify-content:center;
    font-family:var(--font-display);font-weight:600;font-size:13.5px;
    box-shadow:0 6px 16px -6px rgba(139,63,252,0.6);
  }
  .rabtaqr-dash .dash-avatar-lg{width:44px;height:44px;font-size:15px;}
  .rabtaqr-dash .dash-menu-overlay{position:fixed;inset:0;z-index:35;background:transparent;}
  .rabtaqr-dash .dash-dropdown{
    position:absolute;top:calc(100% + 10px);right:0;z-index:41;
    background:#fff;border:1px solid var(--line);border-radius:18px;
    box-shadow:0 24px 44px -20px rgba(24,11,51,0.35);
    width:240px;overflow:hidden;
    animation:dashDropIn .18s ease;
  }
  @keyframes dashDropIn{from{opacity:0;transform:translateY(-6px);}to{opacity:1;transform:translateY(0);}}
  .rabtaqr-dash .dash-dropdown-header{
    display:flex;align-items:center;gap:12px;padding:16px;border-bottom:1px solid var(--line);
  }
  .rabtaqr-dash .dash-dropdown-name{font-weight:600;font-size:14px;color:var(--ink);}
  .rabtaqr-dash .dash-dropdown-email{font-size:11.5px;color:var(--muted);word-break:break-all;}
  .rabtaqr-dash .dash-dropdown-item{
    width:100%;text-align:left;background:none;border:none;padding:12px 16px;
    font-size:14px;font-weight:500;color:var(--text);cursor:pointer;
    transition:background .15s ease;
  }
  .rabtaqr-dash .dash-dropdown-item:hover{background:var(--paper-dim);}
  .rabtaqr-dash .dash-dropdown-danger{color:#B23434;}
  .rabtaqr-dash .dash-dropdown-danger:hover{background:#FDECEC;}

  /* ---- Cards / forms (shared) ---- */
  .rabtaqr-dash .dash-card{
    background:#fff;border:1px solid var(--line);border-radius:24px;
    padding:28px 26px;margin-bottom:8px;
    box-shadow:0 20px 40px -32px rgba(24,11,51,0.25);
  }
  .rabtaqr-dash .dash-card h2{margin-bottom:18px;}
  .rabtaqr-dash .dash-card-head-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;}
  .rabtaqr-dash .dash-card-head-row h2{margin-bottom:0;}
  .rabtaqr-dash .dash-form{display:flex;flex-direction:column;gap:14px;}
  .rabtaqr-dash label{
    display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:var(--text);
  }
  .rabtaqr-dash input{
    font-family:var(--font-body);font-size:15px;padding:11px 13px;border-radius:11px;
    border:1px solid var(--line);background:#fff;color:var(--text);
    transition:border-color .2s ease, box-shadow .2s ease;
  }
  .rabtaqr-dash input:focus{
    outline:none;border-color:var(--brass);box-shadow:0 0 0 3px rgba(139,63,252,0.15);
  }
  .rabtaqr-dash input:disabled{background:var(--paper-dim);color:var(--muted);}
  .rabtaqr-dash .dash-form-actions{display:flex;gap:10px;margin-top:4px;}
  .rabtaqr-dash .dash-saved-msg{
    background:#EAF6F1;border:1px solid #B7E4D3;color:#1FA37C;
    padding:9px 13px;border-radius:10px;font-size:13px;
  }

  .rabtaqr-dash .dash-search{
    width:100%;font-family:var(--font-body);font-size:14.5px;padding:11px 14px;border-radius:12px;
    border:1px solid var(--line);background:#fff;color:var(--text);margin-bottom:12px;
  }
  .rabtaqr-dash .dash-search:focus{
    outline:none;border-color:var(--brass);box-shadow:0 0 0 3px rgba(139,63,252,0.15);
  }

  .rabtaqr-dash .btn{
    display:inline-flex;align-items:center;justify-content:center;gap:8px;
    padding:11px 22px;border-radius:999px;font-weight:600;font-size:14.5px;border:1px solid transparent;
    transition:transform .2s ease, box-shadow .2s ease, background .2s ease, border-color .2s ease;
    cursor:pointer;
  }
  .rabtaqr-dash .btn:hover{transform:translateY(-1px);}
  .rabtaqr-dash .btn:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
  .rabtaqr-dash .btn-sm{padding:8px 16px;font-size:13px;}
  .rabtaqr-dash .btn-brass{background:var(--brass);color:#fff;box-shadow:0 10px 22px -10px rgba(139,63,252,0.6);}
  .rabtaqr-dash .btn-brass:hover:not(:disabled){background:var(--brass-light);}
  .rabtaqr-dash .btn-outline{border-color:var(--line);color:var(--text);background:#fff;}
  .rabtaqr-dash .btn-outline:hover{border-color:var(--brass);}
  .rabtaqr-dash .btn-ghost{background:var(--paper-dim);color:var(--text);}
  .rabtaqr-dash .btn-ghost:hover{background:#E5D6FF;}
  .rabtaqr-dash .btn-danger{background:#FDECEC;color:#B23434;}
  .rabtaqr-dash .btn-danger:hover{background:#FBDCDC;}
  .rabtaqr-dash .btn-ink{background:var(--ink);color:#fff;}
  .rabtaqr-dash .btn-ink:hover{background:var(--ink-soft);}

  .rabtaqr-dash .dash-empty{color:var(--muted);font-size:14.5px;}

  /* ---- Stats ---- */
  .rabtaqr-dash .dash-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px;}
  .rabtaqr-dash .dash-stat{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 10px;text-align:center;}
  .rabtaqr-dash .dash-stat-icon{
    width:34px;height:34px;border-radius:10px;margin:0 auto 8px;
    background:var(--paper-dim);color:var(--brass-deep);
    display:flex;align-items:center;justify-content:center;
  }
  .rabtaqr-dash .dash-stat-icon svg{width:18px;height:18px;}
  .rabtaqr-dash .dash-stat-num{font-family:var(--font-display);font-size:26px;font-weight:600;color:var(--ink);}
  .rabtaqr-dash .dash-stat-label{font-size:12px;color:var(--muted);margin-top:2px;}

  /* ---- Recent activity feed ---- */
  .rabtaqr-dash .dash-feed{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;}
  .rabtaqr-dash .dash-feed li{display:flex;align-items:flex-start;gap:12px;font-size:14px;}
  .rabtaqr-dash .dash-feed-dot{
    width:8px;height:8px;border-radius:50%;background:var(--brass);margin-top:6px;flex:none;
    box-shadow:0 0 0 4px var(--paper-dim);
  }
  .rabtaqr-dash .dash-feed-time{font-family:var(--font-mono);font-size:11.5px;color:var(--muted);margin-top:2px;}

  /* ---- Vehicles ---- */
  .rabtaqr-dash .dash-vehicle-list{display:flex;flex-direction:column;gap:12px;}
  .rabtaqr-dash .dash-vehicle-wrap{display:flex;flex-direction:column;}
  .rabtaqr-dash .dash-vehicle{
    background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px 20px;
    display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;
    transition:box-shadow .2s ease;
  }
  .rabtaqr-dash .dash-vehicle:hover{box-shadow:0 16px 30px -24px rgba(24,11,51,0.3);}
  .rabtaqr-dash .dash-vehicle-open{border-radius:18px 18px 0 0;border-bottom-color:transparent;}
  .rabtaqr-dash .dash-vehicle-info{font-size:14.5px;}
  .rabtaqr-dash .dash-vehicle-info b{color:var(--ink);}
  .rabtaqr-dash .dash-vehicle-meta{color:var(--muted);}
  .rabtaqr-dash .dash-badge{
    margin-left:10px;font-family:var(--font-mono);font-size:11px;letter-spacing:0.04em;
    color:var(--brass-deep);background:var(--paper-dim);padding:3px 10px;border-radius:999px;
  }
  .rabtaqr-dash .dash-badge-off{color:#B23434;background:#FDECEC;}
  .rabtaqr-dash .dash-vehicle-actions{display:flex;gap:8px;flex-wrap:wrap;}

  .rabtaqr-dash .dash-activity{
    background:var(--paper-dim);border-radius:0 0 18px 18px;padding:14px 20px;
    font-size:13px;color:var(--muted);
  }
  .rabtaqr-dash .dash-activity ul{margin:0;padding-left:18px;}
  .rabtaqr-dash .dash-activity li{margin-bottom:3px;font-family:var(--font-mono);font-size:12px;}
  .rabtaqr-dash .dash-activity-empty{margin:0;font-style:italic;}

  .rabtaqr-dash .dash-qr-card{
    text-align:center;margin-top:32px;padding:32px 26px;
    border:2px dashed var(--brass);border-radius:24px;background:#fff;
  }
  .rabtaqr-dash .dash-qr-card .eyebrow{justify-content:center;}
  .rabtaqr-dash .dash-qr-sub{color:var(--muted);font-size:13.5px;margin:0 0 6px;}
  .rabtaqr-dash .dash-qr-card img{width:220px;height:220px;margin:14px auto;border-radius:12px;}
  .rabtaqr-dash .dash-qr-url{font-family:var(--font-mono);font-size:12px;color:var(--muted);margin:6px 0 18px;word-break:break-all;}
  .rabtaqr-dash .dash-qr-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}

  .rabtaqr-dash .dash-profile-note{font-size:12.5px;color:var(--muted);margin:-4px 0 2px;}
`;
