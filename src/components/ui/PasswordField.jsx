import { useMemo } from 'react';

function passwordChecks(password) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  };
}

function strengthScore(checks) {
  const passed = Object.values(checks).filter(Boolean).length;
  if (passed === 0) return 0;
  if (passed <= 2) return 1;
  if (passed === 3) return 2;
  return 3;
}

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Strong'];

export default function PasswordField({
  label,
  id,
  value,
  onChange,
  showStrength = false,
  showRules = false,
  error,
  autoComplete,
}) {
  const checks = useMemo(() => passwordChecks(value), [value]);
  const score = strengthScore(checks);

  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
        </label>
      )}
      <div className="field__password">
        <input
          id={id}
          type="password"
          className="field__input"
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
        />
      </div>
      {showStrength && value && (
        <div className="password-strength">
          <div className="password-strength__bar">
            {[1, 2, 3].map((level) => (
              <span
                key={level}
                className={`password-strength__segment ${score >= level ? `password-strength__segment--${level}` : ''}`}
              />
            ))}
          </div>
          <span className="password-strength__label">{STRENGTH_LABELS[score]}</span>
        </div>
      )}
      {showRules && (
        <ul className="password-rules">
          <li className={checks.length ? 'ok' : ''}>At least 8 characters</li>
          <li className={checks.upper ? 'ok' : ''}>One uppercase letter</li>
          <li className={checks.lower ? 'ok' : ''}>One lowercase letter</li>
          <li className={checks.number ? 'ok' : ''}>One number</li>
        </ul>
      )}
      {error && <p className="field__error">{error}</p>}
    </div>
  );
}

export { passwordChecks };
