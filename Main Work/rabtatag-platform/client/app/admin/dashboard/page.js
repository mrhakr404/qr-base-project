'use client';
import { useState, useEffect } from 'react';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const PIE_COLORS = ['#1FA37C', '#D64545'];

export default function AdminDashboard() {
  const { token, checking } = useAdminAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [trend, setTrend] = useState([]);
  const [tab, setTab] = useState('users');
  const [userSearch, setUserSearch] = useState('');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [editingUser, setEditingUser] = useState(null); // naya — jis user ko edit kar rahe hain
  const [editForm, setEditForm] = useState({ full_name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const fetchAll = () => {
    if (!token) return;
    fetch('http://localhost:5000/api/admin/stats', { headers })
      .then(res => res.json()).then(setStats);
    fetch('http://localhost:5000/api/admin/users', { headers })
      .then(res => res.json()).then(setUsers);
    fetch('http://localhost:5000/api/admin/vehicles', { headers })
      .then(res => res.json()).then(setVehicles);
    fetch('http://localhost:5000/api/admin/scans-trend', { headers })
      .then(res => res.json()).then(setTrend);
  };

  useEffect(() => {
    fetchAll();
  }, [token]);

  const toggleUserStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    await fetch(`http://localhost:5000/api/admin/users/${user.id}/status`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchAll();
  };

  const deleteUser = async (user) => {
    if (!confirm(`"${user.full_name}" ko delete karna hai? Iski saari vehicles aur QR tags bhi delete ho jayenge.`)) return;
    await fetch(`http://localhost:5000/api/admin/users/${user.id}`, {
      method: 'DELETE',
      headers
    });
    fetchAll();
  };

  const toggleQrStatus = async (v) => {
    if (!v.qr_id) return;
    const newStatus = v.qr_status === 'active' ? 'inactive' : 'active';
    await fetch(`http://localhost:5000/api/admin/qr/${v.qr_id}/status`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchAll();
  };

  // ===== Edit Modal Ke Functions =====
  const openEdit = (user) => {
    setEditingUser(user);
    setEditForm({ full_name: user.full_name, email: user.email, phone: user.phone });
    setEditError('');
  };

  const closeEdit = () => {
    setEditingUser(null);
    setEditError('');
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setEditError('');
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok) {
        closeEdit();
        fetchAll();
      } else {
        setEditError(data.error || 'Update fail hua');
      }
    } catch (err) {
      setEditError('Server se connect nahi ho saka');
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin/login';
  };

  if (checking) return <div className="text-center mt-20 text-gray-900">Checking...</div>;
  if (!token) return null;

  const filteredUsers = users.filter(u =>
    u.full_name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredVehicles = vehicles.filter(v =>
    v.vehicle_number?.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
    v.owner_name?.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
    (v.qr_token || '').toLowerCase().includes(vehicleSearch.toLowerCase())
  );

  const userStatusData = [
    { name: 'Active', value: users.filter(u => u.status === 'active').length },
    { name: 'Suspended', value: users.filter(u => u.status !== 'active').length },
  ];

  const qrStatusData = [
    { name: 'Active', value: vehicles.filter(v => v.qr_id && v.qr_status === 'active').length },
    { name: 'Inactive', value: vehicles.filter(v => v.qr_id && v.qr_status !== 'active').length },
  ];

  const topScanned = [...vehicles]
    .filter(v => v.qr_id)
    .sort((a, b) => (b.scan_count || 0) - (a.scan_count || 0))
    .slice(0, 5)
    .map(v => ({ name: v.vehicle_number, scans: v.scan_count || 0 }));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#123C69] text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">RabtaTag — Super Admin</h1>
        <button onClick={logout} className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg">
          Logout
        </button>
      </div>

      <div className="max-w-5xl mx-auto p-6">
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Users" value={stats.totalUsers} color="#123C69" />
            <StatCard label="Total Vehicles" value={stats.totalVehicles} color="#2E86DE" />
            <StatCard label="QR Tags" value={stats.totalQrTags} color="#1FA37C" />
            <StatCard label="Total Scans" value={stats.totalScans} color="#C98A1E" />
          </div>
        )}

        <div className="flex gap-2 mb-4 border-b">
          <TabButton active={tab === 'users'} onClick={() => setTab('users')}>Users</TabButton>
          <TabButton active={tab === 'vehicles'} onClick={() => setTab('vehicles')}>Vehicles & QR</TabButton>
          <TabButton active={tab === 'analytics'} onClick={() => setTab('analytics')}>Analytics</TabButton>
        </div>

        {/* ===== USERS TAB ===== */}
        {tab === 'users' && (
          <>
            <input
              placeholder="Search by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full mb-3 px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400"
            />
            <div className="bg-white rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left">
                  <tr>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Name</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Email</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Phone</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Status</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Joined</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="border-t">
                      <td className="px-4 py-3 text-gray-900">{u.full_name}</td>
                      <td className="px-4 py-3 text-gray-900">{u.email}</td>
                      <td className="px-4 py-3 text-gray-900">{u.phone}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          u.status === 'active' ? 'bg-green-50 text-[#1FA37C]' : 'bg-red-50 text-red-600'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => openEdit(u)}
                            className="text-xs px-2 py-1 rounded-lg bg-blue-50 text-[#2E86DE] hover:bg-blue-100"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleUserStatus(u)}
                            className="text-xs px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800"
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            onClick={() => deleteUser(u)}
                            className="text-xs px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Koi result nahi mila</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ===== VEHICLES TAB ===== */}
        {tab === 'vehicles' && (
          <>
            <input
              placeholder="Search by vehicle, owner, or QR token..."
              value={vehicleSearch}
              onChange={(e) => setVehicleSearch(e.target.value)}
              className="w-full mb-3 px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400"
            />
            <div className="bg-white rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left">
                  <tr>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Vehicle</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Owner</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">QR Token</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">QR Status</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Scans</th>
                    <th className="px-4 py-3 text-gray-700 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map((v) => (
                    <tr key={v.id} className="border-t">
                      <td className="px-4 py-3 text-gray-900">{v.vehicle_number} — {v.model}</td>
                      <td className="px-4 py-3 text-gray-900">
                        {v.owner_name}<br/>
                        <span className="text-xs text-gray-500">{v.owner_email}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-900">{v.qr_token || '—'}</td>
                      <td className="px-4 py-3">
                        {v.qr_id ? (
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            v.qr_status === 'active' ? 'bg-green-50 text-[#1FA37C]' : 'bg-red-50 text-red-600'
                          }`}>
                            {v.qr_status}
                          </span>
                        ) : <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-900">{v.scan_count ?? 0}</td>
                      <td className="px-4 py-3">
                        {v.qr_id && (
                          <button
                            onClick={() => toggleQrStatus(v)}
                            className="text-xs px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800"
                          >
                            {v.qr_status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredVehicles.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Koi result nahi mila</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ===== ANALYTICS TAB ===== */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border p-5">
              <h3 className="text-gray-800 font-semibold mb-3">Scans — Pichle 7 Din (Live)</h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#374151', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#374151', fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#1FA37C" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border p-5">
                <h3 className="text-gray-800 font-semibold mb-3">Users by Status</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={userStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {userStatusData.map((entry, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-xl border p-5">
                <h3 className="text-gray-800 font-semibold mb-3">QR Tags by Status</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={qrStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {qrStatusData.map((entry, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border p-5">
              <h3 className="text-gray-800 font-semibold mb-3">Top 5 Most-Scanned Vehicles</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topScanned}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#374151', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="scans" fill="#123C69" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              {topScanned.length === 0 && (
                <p className="text-center text-gray-400 text-sm mt-2">Abhi tak koi scan nahi hua</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ===== EDIT USER MODAL ===== */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit User</h3>
            <form onSubmit={saveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                <input
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900"
                />
              </div>

              {editError && (
                <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {editError}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#123C69] text-white py-2 rounded-lg disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={closeEdit}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="bg-white rounded-xl border p-4">
      <p className="text-2xl font-bold" style={{ color }}>{value ?? '—'}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium border-b-2 ${
        active ? 'border-[#123C69] text-[#123C69]' : 'border-transparent text-gray-500'
      }`}
    >
      {children}
    </button>
  );
}