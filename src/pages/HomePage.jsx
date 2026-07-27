import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import {
  IconGrid,
  IconLock,
  IconPhotos,
  IconShield,
  IconUpload,
  IconUsers,
} from '../components/ui/Icons';

const FEATURES = [
  {
    icon: IconPhotos,
    title: 'Private photo library',
    desc: 'Every user gets an isolated gallery. Your photos are visible only to you.',
  },
  {
    icon: IconShield,
    title: 'AES-256 encrypted storage',
    desc: 'Images are encrypted on the server before being written to disk.',
  },
  {
    icon: IconLock,
    title: 'Authenticated access',
    desc: 'Photos are served through secure API calls — never as public static files.',
  },
  {
    icon: IconUpload,
    title: 'Secure photo upload',
    desc: 'Drag-and-drop uploads with type validation and a 10 MB size limit.',
  },
  {
    icon: IconUsers,
    title: 'Admin management',
    desc: 'Administrators manage users, roles, and platform-wide content.',
  },
  {
    icon: IconGrid,
    title: 'Modern gallery experience',
    desc: 'Search, sort, lightbox viewing, and responsive design on every device.',
  },
];

export default function HomePage() {
  return (
    <div className="landing">
      <section className="hero container">
        <div className="hero__grid">
          <div className="hero__content">
            <span className="hero__badge">
              <IconShield /> Enterprise-grade security
            </span>
            <h1 className="hero__title">
              Your photos,{' '}
              <span className="hero__title-accent">secured like a cloud platform</span>
            </h1>
            <p className="hero__subtitle">
              Upload, organize, and access your personal gallery with AES-256 encryption at
              rest, per-user isolation, and role-based admin controls.
            </p>
            <div className="hero__actions">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Get started free
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Sign in
                </Button>
              </Link>
            </div>
            <div className="hero__trust">
              <span className="hero__trust-item">
                <IconShield /> AES-256 encryption
              </span>
              <span className="hero__trust-item">
                <IconLock /> JWT authentication
              </span>
              <span className="hero__trust-item">
                <IconPhotos /> Private galleries
              </span>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero-mockup">
              <div className="hero-mockup__bar">
                <span className="hero-mockup__dot" />
                <span className="hero-mockup__dot" />
                <span className="hero-mockup__dot" />
              </div>
              <div className="hero-mockup__body">
                <div className="hero-mockup__tile" />
                <div className="hero-mockup__tile" />
                <div className="hero-mockup__tile" />
                <div className="hero-mockup__tile" />
              </div>
              <div className="hero-mockup__shield">
                <IconShield />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="security-section">
        <div className="container security-section__grid">
          <div className="security-section__content">
            <p className="section-eyebrow" style={{ textAlign: 'left' }}>
              Security first
            </p>
            <h2>Built to protect your memories</h2>
            <p>
              Unlike ordinary photo apps, every image is encrypted before storage and can only
              be accessed through authenticated requests tied to your account.
            </p>
            <ul className="security-list">
              <li>
                <span className="security-list__icon">
                  <IconShield />
                </span>
                <span className="security-list__text">
                  <strong>AES-256-CBC encryption</strong>
                  <span>Files encrypted at rest on the server</span>
                </span>
              </li>
              <li>
                <span className="security-list__icon">
                  <IconLock />
                </span>
                <span className="security-list__text">
                  <strong>No public image URLs</strong>
                  <span>Secure blob delivery via authenticated API</span>
                </span>
              </li>
              <li>
                <span className="security-list__icon">
                  <IconUsers />
                </span>
                <span className="security-list__text">
                  <strong>Per-user isolation</strong>
                  <span>You only see photos you uploaded</span>
                </span>
              </li>
            </ul>
          </div>
          <div className="security-visual">
            <div className="security-visual__icon">
              <IconLock />
            </div>
            <p className="security-visual__label">Encrypted · Authenticated · Private</p>
          </div>
        </div>
      </section>

      <section id="features" className="features container">
        <p className="section-eyebrow">Features</p>
        <h2 className="section-title">Everything you need for secure photo management</h2>
        <p className="section-subtitle">
          A complete platform for personal photo storage with enterprise-grade security built in.
        </p>
        <div className="features__grid">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <article key={title} className="feature-card">
              <div className="feature-card__icon">
                <Icon />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>Ready to protect your memories?</h2>
            <p>Create a free account and start uploading in minutes.</p>
          </div>
          <Link to="/register">
            <Button variant="secondary" size="lg">
              Create account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
