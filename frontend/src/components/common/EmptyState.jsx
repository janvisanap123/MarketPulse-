export function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="mp-empty-state">
      {Icon && (
        <div className="mp-empty-state__icon" aria-hidden="true">
          <Icon size={26} strokeWidth={1.6} />
        </div>
      )}
      <div style={{ fontWeight: 600, fontSize: 'var(--text-md)', color: 'var(--text-primary)' }}>
        {title}
      </div>
      {description && (
        <p style={{ margin: 0, maxWidth: '420px', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 'var(--space-2)' }}>{action}</div>}
    </div>
  );
}
