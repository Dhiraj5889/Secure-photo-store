import { IconAlert, IconCheck, IconClose } from './Icons';

const ICONS = {
  error: IconAlert,
  success: IconCheck,
  info: IconAlert,
};

export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;
  const Icon = ICONS[type] || ICONS.info;

  return (
    <div className={`alert alert--${type}`} role="alert">
      <span className="alert__icon">
        <Icon />
      </span>
      <span className="alert__content">{message}</span>
      {onClose && (
        <button type="button" className="alert__close" onClick={onClose} aria-label="Dismiss">
          <IconClose />
        </button>
      )}
    </div>
  );
}
