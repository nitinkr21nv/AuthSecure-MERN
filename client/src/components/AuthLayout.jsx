import { KeyRound, Lock, ShieldCheck } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="AuthSecure security overview">
        <div className="brand-mark">
          <span className="brand-mark-icon" aria-hidden="true">
            <ShieldCheck size={22} />
          </span>
          <span>AuthSecure</span>
        </div>

        <div className="auth-brand-body">
          <h1 className="auth-brand-title">
            Secure Access. Seamless Experience.
          </h1>
          <p className="auth-brand-tagline">
            Full-stack MERN authentication built with bcrypt password hashing,
            HttpOnly JWT cookies, and role-based access control.
          </p>

          <ul className="security-list">
            <li className="security-list-item">
              <Lock size={18} className="security-list-icon" aria-hidden="true" />
              <div>
                <div className="security-list-title">Bcrypt Password Hashing</div>
                <div className="security-list-desc">
                  Salted 12-round hashes ensure plaintext passwords are never stored or exposed.
                </div>
              </div>
            </li>
            <li className="security-list-item">
              <KeyRound size={18} className="security-list-icon" aria-hidden="true" />
              <div>
                <div className="security-list-title">HttpOnly JWT Sessions</div>
                <div className="security-list-desc">
                  Signed tokens with automatic expiration and CSRF protection keep sessions safe.
                </div>
              </div>
            </li>
            <li className="security-list-item">
              <ShieldCheck size={18} className="security-list-icon" aria-hidden="true" />
              <div>
                <div className="security-list-title">Role-Based Authorization</div>
                <div className="security-list-desc">
                  Server-verified middleware enforces strict boundaries between user and admin routes.
                </div>
              </div>
            </li>
          </ul>
        </div>

        <div className="auth-brand-footer">
          AuthSecure · MERN Authentication System
        </div>
      </aside>

      <main className="auth-form-panel">
        <section className="auth-card" aria-labelledby="auth-card-heading">
          <div className="auth-card-header">
            <h2 id="auth-card-heading" className="auth-card-title">
              {title}
            </h2>
            <p className="auth-card-subtitle">{subtitle}</p>
          </div>
          {children}
        </section>
      </main>
    </div>
  );
}
