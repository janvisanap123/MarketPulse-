export function Card({ title, subtitle, actions = null, children, className = '' }) {
  return (
    <section className={`mp-card ${className}`.trim()}>
      {(title || actions) && (
        <div className="mp-card__header">
          <div>
            {title && <h2 className="mp-card__title">{title}</h2>}
            {subtitle && <p className="mp-card__subtitle">{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div className="mp-card__body">{children}</div>
    </section>
  );
}
