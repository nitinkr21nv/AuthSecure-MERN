import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, LogIn, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { parseApiError } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const registrationSuccess = location.state?.registrationSuccess || '';
  const logoutSuccess = location.state?.logoutSuccess || '';
  const fromPath = location.state?.from?.pathname || '/dashboard';

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
    if (sessionNotice) clearSessionNotice();
  }

  function validateForm() {
    const errors = {};
    const trimmedEmail = form.email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      navigate(fromPath === '/login' ? '/dashboard' : fromPath, {
        replace: true,
      });
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to sign in. Please try again.');
      setServerError(parsed.message);
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Enter your registered email and password to continue."
    >
      {sessionNotice && (
        <div className="alert alert-warning" role="alert">
          <Clock size={18} className="alert-icon" aria-hidden="true" />
          <span>{sessionNotice}</span>
        </div>
      )}

      {registrationSuccess && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" aria-hidden="true" />
          <span>{registrationSuccess}</span>
        </div>
      )}

      {logoutSuccess && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" aria-hidden="true" />
          <span>{logoutSuccess}</span>
        </div>
      )}

      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <div className="input-wrapper">
            <span className="input-icon-left" aria-hidden="true">
              <Mail size={17} />
            </span>
            <input
              id="login-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="nitin@example.com"
              autoComplete="email"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              className={`text-input ${fieldErrors.email ? 'input-error' : ''}`}
            />
          </div>
          {fieldErrors.email && (
            <span id="login-email-error" className="field-error-text" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
          disabled={submitting}
        />

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <LogIn size={17} aria-hidden="true" />
              <span>Sign in</span>
            </>
          )}
        </button>
      </form>

      <div className="auth-switch-footer">
        New to AuthSecure? <Link to="/register">Create an account</Link>
      </div>
    </AuthLayout>
  );
}
