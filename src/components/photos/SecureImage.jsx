import { useEffect, useState } from 'react';
import { photosApi } from '../../services/api';

export default function SecureImage({ filename, alt, className, onClick }) {
  const [src, setSrc] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl;
    let cancelled = false;

    (async () => {
      try {
        const blob = await photosApi.fetchImageBlob(filename);
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [filename]);

  if (failed) {
    return <div className={`secure-image secure-image--error ${className || ''}`}>Unavailable</div>;
  }

  if (!src) {
    return <div className={`skeleton skeleton--image ${className || ''}`} />;
  }

  return (
    <img src={src} alt={alt} className={className} onClick={onClick} loading="lazy" />
  );
}
