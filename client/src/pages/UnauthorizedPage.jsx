import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function UnauthorizedPage() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="center-state-page">
      <section className="state-card" aria-labelledby="unauthorized-heading">
        <div className="state-icon-box danger" aria-hidden="true">
          <ShieldAlert size={26} />
        </div>
        <div className="state-code">HTTP 403 · FORBIDDEN</div>
        <h1 id="unauthorized-heading" className="state-title">
          Access Restricted
        </h1>
        <p className="state-desc">
          Your account does not have administrator privileges required to view
          this section.
        </p>
        <div className="state-actions">
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              {isAuthenticated ? 'Return to Dashboard' : 'Go to Sign In'}
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
