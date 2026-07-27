import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { photosApi } from '../services/api';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function UploadPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [progress, setProgress] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const validateFiles = (list) => {
    const valid = [];
    const errors = [];
    list.forEach((file) => {
      if (!ALLOWED.includes(file.type)) {
        errors.push(`${file.name}: invalid type`);
      } else if (file.size > MAX_SIZE) {
        errors.push(`${file.name}: exceeds 10MB`);
      } else {
        valid.push(file);
      }
    });
    return { valid, errors };
  };

  const addFiles = useCallback((fileList) => {
    const arr = Array.from(fileList);
    const { valid, errors } = validateFiles(arr);
    if (errors.length) setError(errors.join('. '));
    else setError('');

    setFiles((prev) => [...prev, ...valid]);
    valid.forEach((file) => {
      const url = URL.createObjectURL(file);
      setPreviews((prev) => [...prev, { name: file.name, url }]);
    });
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const uploadAll = async () => {
    if (!files.length) {
      setError('Select at least one image');
      return;
    }
    setUploading(true);
    setSuccess('');
    setError('');
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        await photosApi.upload(file, (evt) => {
          if (evt.total) {
            const pct = Math.round((evt.loaded / evt.total) * 100);
            setProgress((p) => ({ ...p, [file.name]: pct }));
          }
        });
        ok += 1;
      } catch (err) {
        setError((e) => (e ? `${e} · ` : '') + `${file.name}: ${err.message}`);
      }
    }
    setUploading(false);
    if (ok > 0) {
      setSuccess(`${ok} photo${ok > 1 ? 's' : ''} uploaded successfully`);
      setFiles([]);
      previews.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews([]);
      setProgress({});
      setTimeout(() => navigate('/gallery'), 800);
    }
  };

  const clearQueue = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setFiles([]);
    setPreviews([]);
    setProgress({});
  };

  return (
    <div className="page container page--narrow">
      <header className="page-header">
        <div>
          <h1>Upload photos</h1>
          <p className="page-header__sub">JPEG, PNG, WebP, or GIF · Max 10MB each</p>
        </div>
      </header>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} />

      <div
        className={`dropzone ${dragOver ? 'dropzone--active' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <p>Drag and drop images here</p>
        <label className="dropzone__browse">
          Browse files
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            hidden
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </label>
      </div>

      {previews.length > 0 && (
        <div className="upload-preview">
          {previews.map((p) => (
            <div key={p.url} className="upload-preview__item">
              <img src={p.url} alt={p.name} />
              <span>{p.name}</span>
              {progress[p.name] != null && (
                <div className="progress-bar">
                  <div className="progress-bar__fill" style={{ width: `${progress[p.name]}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="upload-actions">
        <Button variant="ghost" onClick={clearQueue} disabled={uploading || !files.length}>
          Clear
        </Button>
        <Button variant="primary" onClick={uploadAll} loading={uploading} disabled={!files.length}>
          Upload {files.length ? `(${files.length})` : ''}
        </Button>
      </div>
    </div>
  );
}
