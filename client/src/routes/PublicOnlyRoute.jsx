import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PublicOnlyRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="center-state-page" role="status" aria-live="polite">
        <div className="state-card">
          <div className="spinner-dark" />
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
            Loading AuthSecure...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
