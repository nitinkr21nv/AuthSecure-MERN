import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api, { parseApiError } from '../services/api';

function formatDate(value) {
  if (!value) return 'Never';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    adminCount: 0,
    standardUserCount: 0,
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.users || []);
      setStats(
        response.data.stats || {
          totalUsers: (response.data.users || []).length,
          adminCount: 0,
          standardUserCount: 0,
        }
      );
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to load registered users.');
      if (parsed.status === 403) {
        navigate('/unauthorized', { replace: true });
        return;
      }
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.role.toLowerCase().includes(query)
    );
  }, [users, search]);

  return (
    <div className="app-shell">
      <Navbar />

      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Console</h1>
            <p className="page-subtitle">
              Role-protected directory of registered AuthSecure accounts.
            </p>
          </div>

          <div className="status-badge status-badge-indigo">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Admin Authorization Active</span>
          </div>
        </div>

        <section className="stats-grid" aria-label="Account summary statistics">
          <div className="stat-card">
            <div className="stat-label">Total Registered Accounts</div>
            <div className="stat-value">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Standard Users</div>
            <div className="stat-value">{stats.standardUserCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Administrators</div>
            <div className="stat-value">{stats.adminCount}</div>
          </div>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} className="alert-icon" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <section className="card" aria-labelledby="users-table-heading">
          <div className="card-header">
            <h2 id="users-table-heading" className="card-title">
              <Users size={18} aria-hidden="true" />
              <span>Registered Users</span>
            </h2>

            <div className="toolbar">
              <div className="input-wrapper">
                <span className="input-icon-left" aria-hidden="true">
                  <Search size={15} />
                </span>
                <input
                  type="search"
                  className="search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by name, email, role..."
                  aria-label="Filter registered users"
                />
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ minHeight: '40px' }}
                onClick={loadUsers}
                disabled={loading}
              >
                <RefreshCw size={15} aria-hidden="true" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="spinner-dark" />
              <p style={{ marginTop: '1rem' }}>Loading registered users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-state">
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                No matching users found
              </p>
              <p style={{ marginTop: '0.35rem', fontSize: '0.9rem' }}>
                {search
                  ? 'Try adjusting your search query.'
                  : 'Registered accounts will appear here.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Email Address</th>
                    <th scope="col">Role</th>
                    <th scope="col">Registered</th>
                    <th scope="col">Last Login</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((account) => (
                    <tr key={account.id}>
                      <td style={{ fontWeight: 600 }}>{account.name}</td>
                      <td>{account.email}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            account.role === 'admin'
                              ? 'status-badge-indigo'
                              : 'status-badge-navy'
                          }`}
                        >
                          {account.role}
                        </span>
                      </td>
                      <td>{formatDate(account.createdAt)}</td>
                      <td>{formatDate(account.lastLogin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
