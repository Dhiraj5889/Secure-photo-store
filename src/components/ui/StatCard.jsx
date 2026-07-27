export default function StatCard({ icon: Icon, label, value, variant = 'default', trend }) {
  return (
    <article className={`stat-card stat-card--${variant}`}>
      {Icon && (
        <div className="stat-card__icon" aria-hidden>
          <Icon />
        </div>
      )}
      <div className="stat-card__body">
        <p className="stat-card__label">{label}</p>
        <p className="stat-card__value">{value}</p>
        {trend && <p className="stat-card__trend">{trend}</p>}
      </div>
    </article>
  );
}
