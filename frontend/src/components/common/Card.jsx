export default function Card({ title, subtitle, action, children, className = '', padding = 'p-6' }) {
  return (
    <div className={`mp-card ${padding} ${className}`}>
      {(title || subtitle || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h3 className="font-serif text-lg font-semibold text-brown-espresso">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
