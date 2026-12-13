import { Bell, X } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';

export default function ToastContainer() {
  const { toasts, removeToast } = useSocket();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-80 max-w-[90vw] flex-col gap-2.5">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 rounded-xl border border-gold bg-brown-espresso p-3.5 text-canvas shadow-lg"
        >
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-gold-light">{toast.title}</p>
            <p className="mt-0.5 text-xs text-canvas/85">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-canvas/60 hover:text-canvas"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
