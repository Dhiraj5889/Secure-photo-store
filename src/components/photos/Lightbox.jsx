import { useEffect, useState } from 'react';
import SecureImage from './SecureImage';

export default function Lightbox({ photo, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!photo) return null;

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close">
        ×
      </button>
      <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
        <SecureImage filename={photo.filename} alt={photo.originalName || photo.filename} />
        <div className="lightbox__meta">
          <p>{photo.originalName || photo.filename}</p>
          {photo.createdAt && (
            <p className="lightbox__date">
              {new Date(photo.createdAt).toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
