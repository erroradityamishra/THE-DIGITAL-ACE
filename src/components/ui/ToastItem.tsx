import { useEffect, useState } from 'react';
import type { Toast } from './Toast';

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (toast.duration !== 0) {
      const timer = setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => onRemove(toast.id), 200);
      }, toast.duration ?? 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, onRemove]);

  const variantStyles = {
    success: 'bg-emerald-primary/10 border-emerald-primary/20 text-emerald-primary',
    error: 'bg-danger-red/10 border-danger-red/20 text-danger-red',
    warning: 'bg-warning-amber/10 border-warning-amber/20 text-warning-amber',
    info: 'bg-info-blue/10 border-info-blue/20 text-info-blue',
  };

  const iconComponents = {
    success: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 6L9 17l-5-5" />
      </svg>
    ),
    error: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M15 9l-6 6M9 9l6 6" />
      </svg>
    ),
    warning: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
    ),
    info: (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
  };

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg border shadow-lg animate-in slide-in-from-right-full duration-300
        ${isExiting ? 'animate-out fade-out slide-out-to-right-full duration-200' : ''}
        ${variantStyles[toast.variant]}
      `}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex-shrink-0 mt-0.5" aria-hidden="true">
        {iconComponents[toast.variant]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-text">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-body-sm opacity-90">{toast.message}</p>}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action!.onClick();
              onRemove(toast.id);
            }}
            className="mt-3 text-sm font-semibold underline hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          setIsExiting(true);
          setTimeout(() => onRemove(toast.id), 200);
        }}
        className="flex-shrink-0 p-1 rounded opacity-50 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
        aria-label="Dismiss notification"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

export { ToastItem };