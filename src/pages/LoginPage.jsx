import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { IconLock, IconPhotos, IconShield } from '../components/ui/Icons';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password, remember);
      navigate(user.role === 'ADMIN' ? '/admin' : from, { replace: true });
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
          <h2>Welcome back to Secure Gallery</h2>
          <p>Sign in to access your private, encrypted photo library.</p>
          <ul className="auth-layout__features">
            <li>
              <span className="auth-layout__feature-icon">
                <IconShield />
              </span>
              AES-256 encrypted storage
            </li>
            <li>
              <span className="auth-layout__feature-icon">
                <IconLock />
              </span>
              Secure authenticated access
            </li>
            <li>
              <span className="auth-layout__feature-icon">
                <IconPhotos />
              </span>
              Your private photo library
            </li>
          </ul>
        </div>
      </aside>

      <div className="auth-layout__form">
        <div className="auth-card">
          <h1>Sign in</h1>
          <p className="auth-card__sub">Enter your credentials to continue</p>
          <Alert type="error" message={error} onClose={() => setError('')} />
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="field">
              <label htmlFor="password" className="field__label">
                Password
              </label>
              <div className="field__password">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="field__input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="field__toggle"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me on this device
            </label>
            <Button type="submit" variant="primary" className="auth-form__submit" loading={loading}>
              Sign in
            </Button>
          </form>
          <p className="auth-card__footer">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
