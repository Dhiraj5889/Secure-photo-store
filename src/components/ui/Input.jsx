export default function Input({
  label,
  id,
  error,
  hint,
  type = 'text',
  ...props
}) {
  const inputId = id || props.name;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      {label && (
        <label htmlFor={inputId} className="field__label">
          {label}
        </label>
      )}
      <input id={inputId} type={type} className="field__input" {...props} />
      {hint && !error && <p className="field__hint">{hint}</p>}
      {error && <p className="field__error">{error}</p>}
    </div>
  );
}
