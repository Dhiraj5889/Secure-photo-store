export default function Card({ title, description, children, className = '', headerAction }) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || headerAction) && (
        <header className="card__header">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {description && <p className="card__desc">{description}</p>}
          </div>
          {headerAction}
        </header>
      )}
      <div className="card__body">{children}</div>
    </section>
  );
}
