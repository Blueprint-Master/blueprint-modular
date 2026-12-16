"use client";

import React, { useState, createContext, useContext, useEffect } from "react";
import { useNotificationHistory } from "@/contexts/NotificationHistoryContext";
import { getNotificationLevel } from "@/lib/notificationLevels";
import { useBpmLocale } from "./i18n";
import "./Toast.css";

const STRINGS = {
  fr: { close: "Fermer" },
  en: { close: "Close" },
} as const;

/**
 * @component bpm.toast
 * @description Système de notifications toast avec provider contexte. Utiliser useToast() pour déclencher.
 * @example
 * // Dans l'app: <ToastProvider>{children}</ToastProvider>
 * // Dans un composant: const { showToast } = useToast(); showToast("Message", "success");
 *
 * @param {object} ToastProvider.props
 * @param {React.ReactNode} props.children - Contenu de l'application. Obligatoire.
 *
 * @associated bpm.message, bpm.notificationCenter
 * @parent bpm.page, bpm.pageLayout
 * @forbidden Action requise / confirmation — utiliser bpm.confirmModal
 */
const TOAST_DURATION_MS = 5000;

type ToastItem = {
  id: number;
  message: string;
  type: string;
  title: string | null;
  pageName: string | null;
  pageIcon: string | null;
};

type ToastContextValue = {
  showToast: (
    message: string,
    type?: string,
    duration?: number,
    title?: string | null,
    pageName?: string | null,
    pageIcon?: string | null,
    level?: number | null
  ) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  type TimedToast = ToastItem & { duration: number };
  const [toasts, setToasts] = useState<TimedToast[]>([]);
  const { addNotification } = useNotificationHistory();

  const visible = React.useRef<TimedToast[]>([]);
  const nextId = React.useRef(0);

  const removeToast = React.useCallback((id: number) => {
    visible.current = visible.current.filter(item => item.id !== id);
    setToasts(visible.current);
  }, []);

  // The history event can arrive synchronously from showToast. Reserve the
  // slot before dispatch, so the echo cannot replace the requested duration.
  const enqueue = React.useCallback((item: Omit<ToastItem, "id">, duration: number) => {
    if (visible.current.some(t => t.message === item.message && t.type === item.type &&
        t.title === item.title && t.pageName === item.pageName)) return false;
    const id = ++nextId.current;
    visible.current = [...visible.current, { ...item, id, duration }];
    setToasts(visible.current);
    return true;
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      const d = (event as CustomEvent<ToastItem>).detail;
      if (!d?.message) return;
      enqueue({
        message: d.message, type: d.type ?? "info", title: d.title ?? null,
        pageName: d.pageName ?? null, pageIcon: d.pageIcon ?? null,
      }, TOAST_DURATION_MS);
    };
    window.addEventListener("bpm-notification-toast", handler);
    return () => {
      window.removeEventListener("bpm-notification-toast", handler);
    };
  }, [enqueue]);

  const showToast = (
    message: string,
    type = "info",
    duration = TOAST_DURATION_MS,
    title: string | null = null,
    pageName: string | null = null,
    pageIcon: string | null = null,
    level: number | null = null
  ) => {
    if (!enqueue({ message, type, title, pageName, pageIcon }, duration)) return;
    const notificationLevel = level ?? getNotificationLevel({ type, title, pageName, message });
    addNotification({ message, type, title, pageName, pageIcon, level: notificationLevel });
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="bpm-toast-container">
        {toasts.map((toast) => (
          <TimedToastView key={toast.id} item={toast} remove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function TimedToastView({ item, remove }: {
  item: ToastItem & { duration: number };
  remove: (id: number) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => remove(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item, remove]);
  return <Toast {...item} onClose={() => remove(item.id)} />;
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

function Toast({
  message,
  type,
  title,
  pageName,
  pageIcon,
  onClose,
}: ToastItem & { onClose: () => void }) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  return (
    <div className={`bpm-toast bpm-toast-${type}`}>
      <div className="bpm-toast-content">
        {pageName && (
          <div className="bpm-toast-page-header">
            {pageIcon && (
              <span className="bpm-toast-page-icon" dangerouslySetInnerHTML={{ __html: pageIcon }} />
            )}
            <span className="bpm-toast-page-name">{pageName}</span>
          </div>
        )}
        {title && (
          <div className="bpm-toast-header">
            <span className="bpm-toast-title">{title}</span>
          </div>
        )}
        <span className="bpm-toast-message">{message}</span>
      </div>
      <button
        type="button"
        className="bpm-toast-close"
        onClick={onClose}
        aria-label={t.close}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", lineHeight: "1" }}
      >
        ×
      </button>
    </div>
  );
}

export default Toast;
