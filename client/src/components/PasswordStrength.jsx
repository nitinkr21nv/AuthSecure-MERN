import { Check, Circle } from 'lucide-react';

export function evaluatePassword(password) {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const metCount = Object.values(checks).filter(Boolean).length;

  let level = 'Weak';
  let barClass = 'active-weak';
  let bars = password.length > 0 ? 1 : 0;

  if (metCount === 5) {
    level = 'Strong';
    barClass = 'active-strong';
    bars = 4;
  } else if (metCount >= 4) {
    level = 'Good';
    barClass = 'active-good';
    bars = 3;
  } else if (metCount >= 2) {
    level = 'Fair';
    barClass = 'active-fair';
    bars = 2;
  }

  return {
    checks,
    isValid: metCount === 5 && password.length <= 128,
    level: password.length === 0 ? 'None' : level,
    barClass,
    bars,
  };
}

export default function PasswordStrength({ password }) {
  const { checks, level, barClass, bars } = evaluatePassword(password);

  const rules = [
    { key: 'length', label: '8+ characters', met: checks.length },
    { key: 'uppercase', label: 'Uppercase (A-Z)', met: checks.uppercase },
    { key: 'lowercase', label: 'Lowercase (a-z)', met: checks.lowercase },
    { key: 'number', label: 'Number (0-9)', met: checks.number },
    { key: 'special', label: 'Special symbol (!@#)', met: checks.special },
  ];

  return (
    <div className="strength-box" aria-live="polite">
      <div className="strength-header">
        <span className="strength-label">Password strength</span>
        <span className="strength-value">{level}</span>
      </div>

      <div className="strength-bars" aria-hidden="true">
        {[1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className={`strength-bar ${index <= bars ? barClass : ''}`}
          />
        ))}
      </div>

      <ul className="strength-rules">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`strength-rule ${rule.met ? 'met' : ''}`}
          >
            {rule.met ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Circle size={11} aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
