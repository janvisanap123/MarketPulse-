import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const ICON_MAP = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
};

export function Alert({ variant = 'info', children, className = '' }) {
  const Icon = ICON_MAP[variant] || Info;
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div className={`mp-alert mp-alert--${variant} ${className}`.trim()} role={role}>
      <Icon size={18} style={{ flexShrink: 0, marginTop: '1px' }} aria-hidden="true" />
      <div className="mp-alert__content">{children}</div>
    </div>
  );
}
