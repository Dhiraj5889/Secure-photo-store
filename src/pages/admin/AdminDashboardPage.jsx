import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';
import Alert from '../../components/ui/Alert';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .stats()
      .then(({ data: d }) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page container">
      <header className="page-header">
        <div>
          <h1>Admin dashboard</h1>
          <p className="page-header__sub">Application overview</p>
        </div>
        <nav className="admin-subnav">
          <Link to="/admin/users" className="admin-subnav__link">
            Users
          </Link>
          <Link to="/admin/photos" className="admin-subnav__link">
            All photos
          </Link>
        </nav>
      </header>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="stats-grid stats-grid--3">
        {loading ? (
          <>
            <div className="skeleton skeleton--stat" />
            <div className="skeleton skeleton--stat" />
          </>
        ) : (
          <>
            <article className="stat-card stat-card--accent">
              <p className="stat-card__label">Total users</p>
              <p className="stat-card__value">{data?.totalUsers ?? 0}</p>
            </article>
            <article className="stat-card stat-card--accent">
              <p className="stat-card__label">Total photos</p>
              <p className="stat-card__value">{data?.totalPhotos ?? 0}</p>
            </article>
          </>
        )}
      </div>

      <div className="admin-panels">
        <section className="panel">
          <h2>Recent uploads</h2>
          {loading ? (
            <div className="skeleton skeleton--block" />
          ) : (
            <ul className="admin-list">
              {(data?.recentPhotos || []).map((p) => (
                <li key={p.id}>
                  <span>{p.originalName || p.filename}</span>
                  <span className="muted">
                    {p.uploader?.email} · {new Date(p.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
              {!data?.recentPhotos?.length && <li className="muted">No uploads yet</li>}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2>New users</h2>
          {loading ? (
            <div className="skeleton skeleton--block" />
          ) : (
            <ul className="admin-list">
              {(data?.recentUsers || []).map((u) => (
                <li key={u.id}>
                  <span>
                    {u.name} ({u.role})
                  </span>
                  <span className="muted">{u.email}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
