import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  isOpen,
  title,
  onClose,
  children,
  footer = null,
  disableClose = false,
  size = 'md',
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !disableClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, disableClose]);

  if (!isOpen) return null;

  return (
    <div
      className="mp-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mp-modal-title"
      onClick={() => {
        if (!disableClose) onClose();
      }}
    >
      <div
        className={`mp-modal ${size === 'lg' ? 'mp-modal--lg' : size === 'sm' ? 'mp-modal--sm' : ''}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mp-modal__header">
          <h2 id="mp-modal-title" className="mp-modal__title">
            {title}
          </h2>
          <button
            type="button"
            className="mp-btn mp-btn--ghost mp-btn--sm"
            onClick={onClose}
            disabled={disableClose}
            aria-label="Close modal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="mp-modal__body">{children}</div>
        {footer && <div className="mp-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
