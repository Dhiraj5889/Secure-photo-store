import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { photosApi } from '../services/api';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Lightbox from '../components/photos/Lightbox';
import SecureImage from '../components/photos/SecureImage';

export default function GalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await photosApi.myPhotos({ search, sort });
      setPhotos(data.photos);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await photosApi.delete(deleteTarget.id);
      setPhotos((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = async (photo) => {
    try {
      const blob = await photosApi.fetchImageBlob(photo.filename);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = photo.originalName || photo.filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page container">
      <header className="page-header">
        <div>
          <h1>My gallery</h1>
          <p className="page-header__sub">Only your uploads appear here</p>
        </div>
      </header>

      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="toolbar">
        <input
          type="search"
          className="toolbar__search"
          placeholder="Search photos…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="toolbar__select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort order"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {loading ? (
        <div className="photo-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton skeleton--card" />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <EmptyState
          title="No photos found"
          description={
            search ? 'Try a different search term.' : 'Upload images to build your gallery.'
          }
          action={
            !search && (
              <Link to="/upload">
                <Button variant="primary">Upload now</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="photo-grid">
          {photos.map((photo) => (
            <article key={photo.id} className="photo-card photo-card--interactive">
              <button
                type="button"
                className="photo-card__click"
                onClick={() => setSelected(photo)}
              >
                <SecureImage
                  filename={photo.filename}
                  alt={photo.originalName}
                  className="photo-card__img"
                />
              </button>
              <div className="photo-card__overlay">
                <p className="photo-card__name">{photo.originalName || photo.filename}</p>
                <p className="photo-card__date">
                  {new Date(photo.createdAt).toLocaleDateString()}
                </p>
                <div className="photo-card__actions">
                  <button type="button" onClick={() => handleDownload(photo)}>
                    Download
                  </button>
                  <button type="button" className="danger" onClick={() => setDeleteTarget(photo)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Lightbox photo={selected} onClose={() => setSelected(null)} />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete photo?"
        message="This will permanently remove the image from your gallery."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
