import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { photosApi } from '../services/api';
import Button from '../components/ui/Button';
import SecureImage from '../components/photos/SecureImage';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / k ** i).toFixed(1))} ${sizes[i]}`;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    photosApi
      .stats()
      .then(({ data }) => setStats(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page container">
      <header className="page-header">
        <div>
          <h1>Hello, {user?.name?.split(' ')[0] || 'there'}</h1>
          <p className="page-header__sub">Your personal gallery overview</p>
        </div>
        <Link to="/upload">
          <Button variant="primary">Upload photos</Button>
        </Link>
      </header>

      {error && <p className="text-error">{error}</p>}

      <div className="stats-grid">
        {loading ? (
          <>
            <div className="skeleton skeleton--stat" />
            <div className="skeleton skeleton--stat" />
          </>
        ) : (
          <>
            <article className="stat-card">
              <p className="stat-card__label">Total photos</p>
              <p className="stat-card__value">{stats?.totalPhotos ?? 0}</p>
            </article>
            <article className="stat-card">
              <p className="stat-card__label">Storage used</p>
              <p className="stat-card__value">{formatBytes(stats?.totalSize)}</p>
            </article>
          </>
        )}
      </div>

      <section className="section">
        <div className="section__head">
          <h2>Recent uploads</h2>
          <Link to="/gallery" className="text-link">
            View all
          </Link>
        </div>
        {loading ? (
          <div className="photo-grid photo-grid--compact">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton skeleton--card" />
            ))}
          </div>
        ) : stats?.recent?.length ? (
          <div className="photo-grid photo-grid--compact">
            {stats.recent.map((photo) => (
              <article key={photo.id} className="photo-card">
                <SecureImage
                  filename={photo.filename}
                  alt={photo.originalName}
                  className="photo-card__img"
                />
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No photos yet. Upload your first image to get started.</p>
        )}
      </section>
    </div>
  );
}
