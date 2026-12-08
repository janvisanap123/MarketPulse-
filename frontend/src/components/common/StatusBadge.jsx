import { getRoleBadgeProps } from '../../utils/badgeMaps';

export function StatusBadge({ variant = 'neutral', showDot = true, children, className = '' }) {
  return (
    <span className={`mp-badge mp-badge--${variant} ${className}`.trim()}>
      {showDot && <span className="mp-badge__dot" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function RoleBadge({ role }) {
  const { label, variant } = getRoleBadgeProps(role);
  return <StatusBadge variant={variant}>{label}</StatusBadge>;
}
