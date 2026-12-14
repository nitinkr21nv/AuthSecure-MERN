import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail, User, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import PasswordStrength, {
  evaluatePassword,
} from '../components/PasswordStrength';
import { useAuth } from '../context/AuthContext';
import { parseApiError } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!successMessage) return undefined;
    const timer = window.setTimeout(() => {
      navigate('/login', {
        replace: true,
        state: {
          registrationSuccess:
            'Account created successfully. Please sign in with your email and password.',
        },
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [successMessage, navigate]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  }

  function validateForm() {
    const errors = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 80) {
      errors.name = 'Full name must be between 2 and 80 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    const strength = evaluatePassword(form.password);
    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (!strength.isValid) {
      errors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.';
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setSuccessMessage(
        data?.message || 'Registration successful! Redirecting to login...'
      );
    } catch (err) {
      const parsed = parseApiError(
        err,
        'Registration failed. Please check your details and try again.'
      );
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
      title="Create your account"
      subtitle="Register for AuthSecure to access your protected dashboard."
    >
      {successMessage && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" aria-hidden="true" />
          <div>
            <div>{successMessage}</div>
            <div style={{ marginTop: '0.25rem', fontSize: '0.82rem' }}>
              Redirecting to sign in...{' '}
              <Link
                to="/login"
                state={{
                  registrationSuccess:
                    'Account created successfully. Please sign in.',
                }}
                style={{ fontWeight: 600 }}
              >
                Go now
              </Link>
            </div>
          </div>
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
          <label htmlFor="register-name" className="field-label">
            Full name
          </label>
          <div className="input-wrapper">
            <span className="input-icon-left" aria-hidden="true">
              <User size={17} />
            </span>
            <input
              id="register-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Nitin Kumar"
              autoComplete="name"
              disabled={submitting || Boolean(successMessage)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              className={`text-input ${fieldErrors.name ? 'input-error' : ''}`}
            />
          </div>
          {fieldErrors.name && (
            <span id="register-name-error" className="field-error-text" role="alert">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="register-email" className="field-label">
            Email address
          </label>
          <div className="input-wrapper">
            <span className="input-icon-left" aria-hidden="true">
              <Mail size={17} />
            </span>
            <input
              id="register-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="nitin@example.com"
              autoComplete="email"
              disabled={submitting || Boolean(successMessage)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              className={`text-input ${fieldErrors.email ? 'input-error' : ''}`}
            />
          </div>
          {fieldErrors.email && (
            <span id="register-email-error" className="field-error-text" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div>
          <PasswordInput
            id="register-password"
            name="password"
            label="Password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a strong password"
            autoComplete="new-password"
            error={fieldErrors.password}
            disabled={submitting || Boolean(successMessage)}
          />
          <PasswordStrength password={form.password} />
        </div>

        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
          disabled={submitting || Boolean(successMessage)}
        />

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={submitting || Boolean(successMessage)}
        >
          {submitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <UserPlus size={17} aria-hidden="true" />
              <span>Create account</span>
            </>
          )}
        </button>
      </form>

      <div className="auth-switch-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
