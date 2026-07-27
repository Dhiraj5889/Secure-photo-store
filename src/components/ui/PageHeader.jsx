export default function PageHeader({ title, subtitle, actions, breadcrumb, badge }) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        {breadcrumb && <div className="page-header__breadcrumb">{breadcrumb}</div>}
        <div className="page-header__title-row">
          <h1>{title}</h1>
          {badge && <span className="badge">{badge}</span>}
        </div>
        {subtitle && <p className="page-header__sub">{subtitle}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}
