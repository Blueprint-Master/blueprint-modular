"use client";

import React, { useMemo, useState } from "react";
import { isCivilDate, isTimestamp } from "./calendar-days";
import { formatEventDate } from "./event-date";
import { useBpmLocale, type BpmLocale } from "./i18n";

const STRINGS = {
  fr: {
    empty: "Aucune notification.",
    unread: "Non lu",
    markRead: "Marquer comme lu",
    remove: "Supprimer",
    markAllRead: "Tout marquer comme lu",
    readSection: "Lues",
    showOlder: "Voir les anciennes",
    justNow: "à l'instant",
    yesterday: "hier",
    dateLocale: "fr-FR",
    minAgo: (n: number) => `il y a ${n} min`,
    hoursAgo: (n: number) => `il y a ${n} h`,
  },
  en: {
    empty: "No notifications.",
    unread: "Unread",
    markRead: "Mark as read",
    remove: "Delete",
    markAllRead: "Mark all as read",
    readSection: "Read",
    showOlder: "Show older",
    justNow: "just now",
    yesterday: "yesterday",
    dateLocale: "en-US",
    minAgo: (n: number) => `${n} min ago`,
    hoursAgo: (n: number) => `${n} h ago`,
  },
} as const;

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * @component bpm.notificationCenter
 * @description Centre de notifications (liste, marquage, suppression).
 */
export interface NotificationCenterProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  maxVisible?: number;
  emptyMessage?: string;
  className?: string;
  /**
   * Largeur maximale du cadre. Défaut `440` — la largeur d'une POPOVER de
   * cloche, qui était jusqu'ici la seule possible. Une PAGE de notifications
   * (l'écran « Alertes » d'une app générée) passe `"100%"` : sans quoi le
   * composant laisse les deux tiers de l'écran vides.
   */
  maxWidth?: number | string;
  /**
   * Clic sur une notification ENTIÈRE — le geste d'une boîte de réception.
   *
   * `NotificationItem.actionLabel` + `onAction` existent déjà et rendent un
   * BOUTON par notification. Ce n'est pas le même geste : sur une liste de
   * vingt éléments, la forme bouton ajoute vingt éléments, là où la référence
   * (Gmail, GitHub) n'en ajoute aucun et laisse cliquer la ligne. Les deux
   * cohabitent — un `actionLabel` reste rendu, et son clic ne déclenche PAS
   * `onItemClick` (cf. `stopPropagation` ci-dessous).
   *
   * Absente = comportement d'aujourd'hui à l'octet : aucune affordance n'est
   * ajoutée, aucune app existante ne bouge.
   */
  onItemClick?: (id: string) => void;
}

function formatNotifTime(iso: string, t: (typeof STRINGS)[BpmLocale]): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffMs = Date.now() - d.getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 60) return t.justNow;
  const min = Math.floor(sec / 60);
  if (min < 60) return t.minAgo(min);
  const h = Math.floor(min / 60);
  if (h < 24) return t.hoursAgo(h);
  const days = Math.floor(h / 24);
  if (days === 1) return t.yesterday;
  return d.toLocaleDateString(t.dateLocale, { day: "numeric", month: "short" });
}

function TypeGlyph({ type }: { type: NotificationItem["type"] }) {
  const common = {
    width: 28,
    height: 28,
    borderRadius: "50%",
    display: "flex" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    fontSize: 14,
    fontWeight: 700 as const,
    flexShrink: 0,
  };
  switch (type) {
    case "success":
      return (
        <span aria-hidden style={{ ...common, background: "color-mix(in srgb, var(--bpm-success) 22%, transparent)", color: "var(--bpm-success)" }}>
          ✓
        </span>
      );
    case "warning":
      return (
        <span aria-hidden style={{ ...common, background: "color-mix(in srgb, var(--bpm-warning) 22%, transparent)", color: "var(--bpm-warning)" }}>
          !
        </span>
      );
    case "error":
      return (
        <span aria-hidden style={{ ...common, background: "color-mix(in srgb, var(--bpm-error) 22%, transparent)", color: "var(--bpm-error)" }}>
          ×
        </span>
      );
    default:
      return (
        <span aria-hidden style={{ ...common, background: "color-mix(in srgb, var(--bpm-info, var(--bpm-accent)) 22%, transparent)", color: "var(--bpm-info, var(--bpm-accent))" }}>
          i
        </span>
      );
  }
}

/**
 * @component bpm.notificationCenter
 * @description Liste de notifications groupées (non lues / lues), actions lecture et suppression.
 * @example
 * bpm.notificationCenter({ notifications, onMarkRead: markRead, onDismiss: dismiss })
 * @props
 * - notifications (NotificationItem[], obligatoire) — { id, title, message?, read, date }.
 * - onMarkRead (function, obligatoire) — Callback (id) marque comme lu.
 * - onMarkAllRead (function, optionnel) — Marque toutes les notifications comme lues.
 * - onDismiss (function, optionnel) — Callback (id) supprime une notification.
 * - maxVisible (number, optionnel) — Nombre maximum affiché.
 * - emptyMessage (string, optionnel) — Message liste vide.
 * - className (string, optionnel) — Classes CSS additionnelles.
 * - maxWidth (number|string, optionnel) — Largeur maximale du cadre (défaut 440).
 * - onItemClick (function, optionnel) — Callback (id) au clic sur la LIGNE entière (geste boîte de réception).
 * @parent bpm.topNav, bpm.drawer, bpm.page
 * @associated bpm.activityFeed, bpm.toast, bpm.badge
 * @forbidden Message éphémère unique — utiliser bpm.toast
 */
export function NotificationCenter({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDismiss,
  maxVisible = 50,
  emptyMessage,
  className = "",
  maxWidth = 440,
  onItemClick,
}: NotificationCenterProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const effEmptyMessage = emptyMessage ?? t.empty;
  const [showAll, setShowAll] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cap = showAll ? notifications.length : Math.min(maxVisible, notifications.length);
  const list = useMemo(() => {
    const slice = notifications.slice(0, cap);
    const unread = slice.filter((n) => !n.read);
    const read = slice.filter((n) => n.read);
    return { unread, read, hasMore: notifications.length > maxVisible && !showAll };
  }, [notifications, cap, maxVisible, showAll]);

  if (notifications.length === 0) {
    return (
      <div
        className={`bpm-notification-center ${className}`.trim()}
        role="status"
        style={{
          textAlign: "center",
          padding: 40,
          color: "var(--bpm-text-secondary)",
          border: "1px solid var(--bpm-border)",
          borderRadius: "var(--bpm-radius)",
          background: "var(--bpm-surface)",
        }}
      >
        <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
          style={{display: "block", margin: "0 auto 8px"}}>
          <path d="M5 10V9a7 7 0 0 1 14 0v1c0 3 1 5 2 7H3c1-2 2-4 2-7ZM10 20a2.5 2.5 0 0 0 4 0" />
        </svg>
        {effEmptyMessage}
      </div>
    );
  }

  /* CLIC SUR LA LIGNE (#191) — les props d'affordance ne sont posées que si
     `onItemClick` est fourni. Sans elle, le `<li>` est exactement celui d'hier :
     pas de `role`, pas de `tabIndex`, pas de curseur, donc aucune app existante
     ne bouge et rien n'entre dans l'ordre de tabulation. */
  const rowInteractionProps = (n: NotificationItem) =>
    onItemClick
      ? {
          role: "button",
          tabIndex: 0,
          onClick: () => onItemClick(n.id),
          onKeyDown: (e: React.KeyboardEvent<HTMLLIElement>) => {
            // Entrée ET Espace : un élément qui se dit `button` doit les deux.
            // Native buttons inside the row own their keyboard activation.
            if (e.target !== e.currentTarget || e.nativeEvent.isComposing) return;
            if (e.key !== "Enter" && e.key !== " ") return;
            // Sans ça, Espace fait défiler la page SOUS la liste.
            e.preventDefault();
            if (!e.repeat) onItemClick(n.id);
          },
        }
      : {};

  /* Les boutons déjà présents vivent DANS la ligne : sans cette garde, marquer
     lu, écarter ou déclencher `onAction` remonterait au `<li>` et ouvrirait
     aussi la fiche. C'est le piège payé côté Maker sur la case « tout
     sélectionner » posée dans un `<th>` qui portait déjà un `onClick` de tri. */
  const stopRowClick = (e: React.MouseEvent) => {
    if (onItemClick) e.stopPropagation();
  };

  const renderRow = (n: NotificationItem) => {
    const hover = hoverId === n.id;
    return (
      <li
        key={n.id}
        {...rowInteractionProps(n)}
        style={{
          borderBottom: "1px solid var(--bpm-border)",
          overflowWrap: "anywhere",
          padding: "12px 14px",
          background: hover ? "color-mix(in srgb, var(--bpm-accent) 6%, var(--bpm-surface))" : n.read ? "color-mix(in srgb, var(--bpm-border) 35%, var(--bpm-surface))" : "var(--bpm-surface)",
          opacity: n.read ? 0.85 : 1,
          transition: "background 0.12s ease",
          ...(onItemClick ? { cursor: "pointer" } : {}),
        }}
        onMouseEnter={() => setHoverId(n.id)}
        onMouseLeave={() => setHoverId(null)}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <TypeGlyph type={n.type} />
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Le badge « non lu » ne DÉPEND PAS de la longueur du titre.
                Avec `flexWrap: "wrap"`, il restait à droite du titre court et
                TOMBAIT sous le titre long : dans une même liste, deux éléments
                voisins ne le portaient pas au même endroit. Le titre occupe
                donc la place restante et se replie SOUS le badge, qui garde sa
                position — en haut à droite, aligné sur la première ligne. */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flexWrap: "nowrap" }}>
              <span style={{ fontWeight: 600, color: "var(--bpm-text-primary)", flex: "1 1 auto", minWidth: 0 }}>{n.title}</span>
              {!n.read && (
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, color: "var(--bpm-accent)", flexShrink: 0, marginTop: 2 }}>
                  <span aria-hidden style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--bpm-accent)" }} />
                  {t.unread}
                </span>
              )}
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--bpm-text-secondary)" }}>{n.message}</p>
            <div style={{ fontSize: 12, color: "var(--bpm-text-secondary)", marginTop: 6 }}>{isCivilDate(n.timestamp) || !isTimestamp(n.timestamp) ? formatEventDate(n.timestamp, bpmLocale) : formatNotifTime(n.timestamp, t)}</div>
            {n.actionLabel && (
              <button
                type="button"
                onClick={(e) => { stopRowClick(e); n.onAction?.(); }}
                style={{
                  marginTop: 8,
                  minHeight: 44,
                  maxWidth: "100%",
                  overflowWrap: "anywhere",
                  padding: "4px 10px",
                  fontSize: 12,
                  borderRadius: "var(--bpm-radius-sm)",
                  border: "1px solid var(--bpm-border)",
                  background: "var(--bpm-surface)",
                  cursor: "pointer",
                  color: "var(--bpm-accent)",
                  fontWeight: 600,
                }}
              >
                {n.actionLabel}
              </button>
            )}
            {/* Keep actions reachable by touch and keyboard without hover. */}
            {!n.read && (
              <button
                type="button"
                onClick={(e) => { stopRowClick(e); onMarkRead(n.id); }}
                style={{
                  display: "block",
                  minHeight: 44,
                  marginTop: 6,
                  maxWidth: "100%",
                  fontSize: 13,
                  padding: "4px 8px",
                  border: "1px solid var(--bpm-border)",
                  borderRadius: "var(--bpm-radius-sm)",
                  background: "var(--bpm-surface)",
                  cursor: "pointer",
                  color: "var(--bpm-text-primary)",
                }}
              >
                {t.markRead}
              </button>
            )}
            {n.read && onDismiss && (
              <button
                type="button"
                onClick={(e) => { stopRowClick(e); onDismiss(n.id); }}
                style={{
                  display: "block",
                  minHeight: 44,
                  marginTop: 6,
                  maxWidth: "100%",
                  fontSize: 13,
                  padding: "4px 8px",
                  border: "1px solid var(--bpm-border)",
                  borderRadius: "var(--bpm-radius-sm)",
                  background: "var(--bpm-surface)",
                  cursor: "pointer",
                  color: "var(--bpm-error)",
                }}
              >
                {t.remove}
              </button>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <section
      className={`bpm-notification-center ${className}`.trim()}
      aria-label="Notifications"
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        background: "var(--bpm-surface)",
        overflow: "hidden",
        /* 440 px est la largeur d'une POPOVER de cloche, et c'était la seule
           possible. Employé comme PAGE (l'écran « Alertes » d'une app générée),
           le composant laissait les deux tiers de l'écran vides. La prop rend
           le cadre réglable ; son défaut reste 440, donc la cloche ne bouge
           pas d'un pixel. */
        maxWidth,
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          padding: "12px 14px",
          borderBottom: "1px solid var(--bpm-border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--bpm-text-primary)" }}>Notifications</h2>
          {unreadCount > 0 && (
            <span
              style={{
                minWidth: 22,
                height: 22,
                padding: "0 6px",
                borderRadius: 999,
                background: "var(--bpm-accent)",
                color: "var(--bpm-accent-contrast)",
                fontSize: 12,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {unreadCount}
            </span>
          )}
        </div>
        {onMarkAllRead && unreadCount > 0 && (
          <button
            type="button"
            onClick={() => onMarkAllRead()}
            style={{
              fontSize: 12,
              fontWeight: 600,
              padding: "6px 10px",
              border: "none",
              background: "transparent",
              color: "var(--bpm-accent)",
              cursor: "pointer",
            }}
          >
            {t.markAllRead}
          </button>
        )}
      </header>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, maxHeight: 420, overflowY: "auto" }}>
        {list.unread.map(renderRow)}
        {list.read.length > 0 && list.unread.length > 0 && (
          <li style={{ padding: "8px 14px", fontSize: 11, fontWeight: 600, color: "var(--bpm-text-secondary)", background: "var(--bpm-bg-app, var(--bpm-bg-secondary))" }}>
            {t.readSection}
          </li>
        )}
        {list.read.map(renderRow)}
      </ul>
      {list.hasMore && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          style={{
            width: "100%",
            padding: 10,
            border: "none",
            borderTop: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-app, var(--bpm-bg-secondary))",
            color: "var(--bpm-accent)",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {t.showOlder}
        </button>
      )}
    </section>
  );
}
