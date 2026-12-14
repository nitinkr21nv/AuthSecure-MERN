import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Shield, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    navigate('/login', {
      replace: true,
      state: { logoutSuccess: 'You have been signed out securely.' },
    });
  }

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <div className="nav-left">
          <NavLink to="/dashboard" className="brand-mark" style={{ textDecoration: 'none' }}>
            <span className="brand-mark-icon" aria-hidden="true">
              <ShieldCheck size={20} />
            </span>
            <span>AuthSecure</span>
          </NavLink>

          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={16} aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Users size={16} aria-hidden="true" />
                <span>Admin Console</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="nav-right">
          {user && (
            <div className="nav-user-pill" title={user.email}>
              <Shield size={14} aria-hidden="true" />
              <span>{user.name}</span>
              <span style={{ opacity: 0.7 }}>({user.role})</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-nav-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Signing out...</span>
              </>
            ) : (
              <>
                <LogOut size={16} aria-hidden="true" />
                <span>Sign out</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
