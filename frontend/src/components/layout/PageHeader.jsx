export function PageHeader({ title, subtitle, actions = null }) {
  return (
    <div className="mp-page-header">
      <div>
        <h1 className="mp-page-header__title">{title}</h1>
        {subtitle && <p className="mp-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="mp-page-header__actions">{actions}</div>}
    </div>
  );
}
