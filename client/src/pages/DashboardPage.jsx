import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Copy,
  Fingerprint,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api, { parseApiError } from '../services/api';

function formatDateTime(value) {
  if (!value) return 'Not recorded yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unavailable';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DashboardPage() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/dashboard');
      setDashboardData(response.data);
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to load dashboard details.');
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const profile = dashboardData?.user || user;
  const sessionInfo = dashboardData?.session;

  async function handleCopyId() {
    if (!profile?.id) return;
    try {
      await navigator.clipboard.writeText(profile.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted environments
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    navigate('/login', {
      replace: true,
      state: { logoutSuccess: 'You have been signed out securely.' },
    });
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">
              Welcome back, {profile?.name || 'User'}
            </h1>
            <p className="page-subtitle">
              Your protected account overview and active JWT session details.
            </p>
          </div>

          <div className="status-badge status-badge-success">
            <span className="status-dot" aria-hidden="true" />
            <span>
              {dashboardData?.authenticationStatus || 'Authenticated'}
            </span>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} className="alert-icon" aria-hidden="true" />
            <div style={{ flex: 1 }}>
              <div>{error}</div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ marginTop: '0.65rem', minHeight: '36px' }}
                onClick={fetchDashboard}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {loading && !dashboardData ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: '3rem' }}>
              <div className="spinner-dark" />
              <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                Loading your authenticated profile...
              </p>
            </div>
          </div>
        ) : (
          <div className="dashboard-grid">
            <section className="card" aria-labelledby="profile-section-heading">
              <div className="card-header">
                <h2 id="profile-section-heading" className="card-title">
                  <User size={18} aria-hidden="true" />
                  <span>Account Information</span>
                </h2>
                <span
                  className={`status-badge ${
                    profile?.role === 'admin'
                      ? 'status-badge-indigo'
                      : 'status-badge-navy'
                  }`}
                >
                  Role: {profile?.role || 'user'}
                </span>
              </div>

              <div className="card-body">
                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-label">
                      <User size={14} aria-hidden="true" />
                      <span>Full Name</span>
                    </div>
                    <div className="info-value">{profile?.name}</div>
                  </div>

                  <div className="info-item">
                    <div className="info-label">
                      <Mail size={14} aria-hidden="true" />
                      <span>Email Address</span>
                    </div>
                    <div className="info-value">{profile?.email}</div>
                  </div>

                  <div className="info-item">
                    <div className="info-label">
                      <Fingerprint size={14} aria-hidden="true" />
                      <span>User ID</span>
                    </div>
                    <div className="info-value mono-value">{profile?.id}</div>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={handleCopyId}
                    >
                      {copiedId ? (
                        <>
                          <Check size={12} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} aria-hidden="true" />
                          <span>Copy ID</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="info-item">
                    <div className="info-label">
                      <ShieldCheck size={14} aria-hidden="true" />
                      <span>Account Role</span>
                    </div>
                    <div className="info-value" style={{ textTransform: 'capitalize' }}>
                      {profile?.role}
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-label">
                      <Calendar size={14} aria-hidden="true" />
                      <span>Account Created</span>
                    </div>
                    <div className="info-value">
                      {formatDateTime(profile?.createdAt)}
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-label">
                      <Clock size={14} aria-hidden="true" />
                      <span>Last Login</span>
                    </div>
                    <div className="info-value">
                      {formatDateTime(profile?.lastLogin)}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <aside className="card" aria-labelledby="session-section-heading">
              <div className="card-header">
                <h2 id="session-section-heading" className="card-title">
                  <KeyRound size={18} aria-hidden="true" />
                  <span>Session Security</span>
                </h2>
              </div>

              <div className="card-body">
                <div className="session-meta-list">
                  <div className="session-meta-row">
                    <span className="session-meta-key">Status</span>
                    <span className="session-meta-val" style={{ color: 'var(--success)' }}>
                      {dashboardData?.authenticationStatus || 'Authenticated'}
                    </span>
                  </div>
                  <div className="session-meta-row">
                    <span className="session-meta-key">Mechanism</span>
                    <span className="session-meta-val">
                      {sessionInfo?.method || 'HttpOnly JWT Cookie'}
                    </span>
                  </div>
                  <div className="session-meta-row">
                    <span className="session-meta-key">Issued At</span>
                    <span className="session-meta-val">
                      {formatDateTime(sessionInfo?.issuedAt)}
                    </span>
                  </div>
                  <div className="session-meta-row">
                    <span className="session-meta-key">Expires At</span>
                    <span className="session-meta-val">
                      {formatDateTime(sessionInfo?.expiresAt)}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: '1.5rem',
                    display: 'grid',
                    gap: '0.65rem',
                  }}
                >
                  {isAdmin && (
                    <Link to="/admin" className="btn btn-primary btn-full" style={{ textDecoration: 'none' }}>
                      <Users size={16} aria-hidden="true" />
                      <span>Open Admin Console</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    className="btn btn-danger-outline btn-full"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
