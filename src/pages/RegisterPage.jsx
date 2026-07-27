import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { passwordChecks } from '../components/ui/PasswordField';
import { IconLock, IconPhotos, IconShield } from '../components/ui/Icons';

function strengthScore(checks) {
  const passed = Object.values(checks).filter(Boolean).length;
  if (passed === 0) return 0;
  if (passed <= 2) return 1;
  if (passed === 3) return 2;
  return 3;
}

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Strong'];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const checks = useMemo(() => passwordChecks(form.password), [form.password]);
  const strong = Object.values(checks).every(Boolean);
  const score = strengthScore(checks);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('All fields are required');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!strong) {
      setError('Please choose a stronger password');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      setSuccess('Account created! Redirecting…');
      setTimeout(() => navigate('/dashboard', { replace: true }), 600);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <aside className="auth-layout__brand">
        <div className="auth-layout__brand-content">
          <span className="auth-layout__brand-logo">◆</span>
          <h2>Join Secure Gallery</h2>
          <p>Create your account and start building a private, encrypted photo library today.</p>
          <ul className="auth-layout__features">
            <li>
              <span className="auth-layout__feature-icon">
                <IconPhotos />
              </span>
              Personal private gallery
            </li>
            <li>
              <span className="auth-layout__feature-icon">
                <IconShield />
              </span>
              Encrypted at rest
            </li>
            <li>
              <span className="auth-layout__feature-icon">
                <IconLock />
              </span>
              Secure by default
            </li>
          </ul>
        </div>
      </aside>

      <div className="auth-layout__form">
        <div className="auth-card auth-card--wide">
          <h1>Create account</h1>
          <p className="auth-card__sub">Get started with your secure photo gallery</p>
          <Alert type="error" message={error} onClose={() => setError('')} />
          <Alert type="success" message={success} />
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <Input label="Full name" name="name" value={form.name} onChange={update('name')} />
            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
            />
            <div className="field">
              <label htmlFor="reg-password" className="field__label">
                Password
              </label>
              <div className="field__password">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="field__input"
                  value={form.password}
                  onChange={update('password')}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="field__toggle"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {form.password && (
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
              <ul className="password-rules">
                <li className={checks.length ? 'ok' : ''}>At least 8 characters</li>
                <li className={checks.upper ? 'ok' : ''}>One uppercase letter</li>
                <li className={checks.lower ? 'ok' : ''}>One lowercase letter</li>
                <li className={checks.number ? 'ok' : ''}>One number</li>
              </ul>
            </div>
            <Input
              label="Confirm password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
            />
            <Button type="submit" variant="primary" className="auth-form__submit" loading={loading}>
              Create account
            </Button>
          </form>
          <p className="auth-card__footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
