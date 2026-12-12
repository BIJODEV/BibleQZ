import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { EXIT_MS, prefersReducedMotion } from '../components/UI/motion';

const ToastContext = createContext({
  toast: {
    success: () => {},
    error: () => {},
    info: () => {},
    warning: () => {},
  },
});

export const useToast = () => useContext(ToastContext);

const VARIANT_STYLES = {
  success: {
    container: 'bg-green-50 border-green-200 text-green-900',
    icon: CheckCircle2,
    iconColor: 'text-green-600',
  },
  error: {
    container: 'bg-red-50 border-red-200 text-red-900',
    icon: AlertCircle,
    iconColor: 'text-red-600',
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-900',
    icon: AlertCircle,
    iconColor: 'text-amber-600',
  },
  info: {
    container: 'bg-sky-tint-1 border-mist text-ink',
    icon: Info,
    iconColor: 'text-brand-blue',
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  // Plays the short exit, then removes the toast.
  const dismiss = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    const remove = () => setToasts((prev) => prev.filter((t) => t.id !== id));
    if (prefersReducedMotion()) {
      remove();
      return;
    }
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    timersRef.current[id] = setTimeout(() => {
      delete timersRef.current[id];
      remove();
    }, EXIT_MS);
  }, []);

  const show = useCallback((variant, message, duration = 4000) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, variant, message }]);
    timersRef.current[id] = setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  const toast = {
    success: (msg, duration) => show('success', msg, duration),
    error: (msg, duration) => show('error', msg, duration),
    warning: (msg, duration) => show('warning', msg, duration),
    info: (msg, duration) => show('info', msg, duration),
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-20 md:bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((item) => {
          const style = VARIANT_STYLES[item.variant] || VARIANT_STYLES.info;
          const Icon = style.icon;
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg origin-bottom-right motion-reduce:animate-none ${
                item.leaving ? 'animate-shrink-out' : 'animate-pop-in'
              } ${style.container}`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${style.iconColor}`} />
              <p className="text-sm font-medium flex-1 leading-snug">{item.message}</p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="opacity-60 hover:opacity-100 p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
