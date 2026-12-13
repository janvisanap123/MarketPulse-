import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function Alert({ type = 'error', message, className = '' }) {
  if (!message) return null;

  const styles = {
    error: 'border-red-200 bg-red-50/90 text-red-900',
    success: 'border-emerald-200 bg-emerald-50/90 text-emerald-900',
    info: 'border-gold-light bg-cream/70 text-brown-espresso',
  };

  const Icon = type === 'success' ? CheckCircle2 : type === 'info' ? Info : AlertCircle;

  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${styles[type]} ${className}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
