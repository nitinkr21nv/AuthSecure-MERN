import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="center-state-page">
      <section className="state-card" aria-labelledby="notfound-heading">
        <div className="state-icon-box indigo" aria-hidden="true">
          <FileQuestion size={26} />
        </div>
        <div className="state-code">HTTP 404 · NOT FOUND</div>
        <h1 id="notfound-heading" className="state-title">
          Page Not Found
        </h1>
        <p className="state-desc">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="state-actions">
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              {isAuthenticated ? 'Back to Dashboard' : 'Back to Sign In'}
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
