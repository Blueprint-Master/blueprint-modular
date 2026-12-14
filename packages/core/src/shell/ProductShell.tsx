"use client";

import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { EmptyState } from "../../../../components/bpm/EmptyState";
import {
  BpmI18nProvider,
  useBpmLocale,
  type BpmLocale,
} from "../../../../components/bpm/i18n";

const phrases = {
  fr: {
    skip: "Aller au contenu",
    navigation: "Navigation principale",
    loading: "Chargement…",
    offline: "Hors connexion",
    error: "Impossible de charger ce contenu.",
    retry: "Réessayer",
    settings: "Paramètres",
    theme: "Apparence",
    system: "Système",
    light: "Clair",
    dark: "Sombre",
    language: "Langue",
    reduceMotion: "Réduire les animations",
    history: "L’histoire du nom",
  },
  en: {
    skip: "Skip to content",
    navigation: "Main navigation",
    loading: "Loading…",
    offline: "Offline",
    error: "Could not load this content.",
    retry: "Try again",
    settings: "Settings",
    theme: "Appearance",
    system: "System",
    light: "Light",
    dark: "Dark",
    language: "Language",
    reduceMotion: "Reduce motion",
    history: "Behind the name",
  },
} as const;

export interface ProductRoute {
  key: string;
  label: string;
  /** A decorative, non-interactive element such as an inline SVG. */
  icon?: ReactNode;
  disabled?: boolean;
}

export type ProductState =
  | { kind: "ready" }
  | { kind: "loading"; message?: string }
  | { kind: "empty"; title?: string; description?: string; action?: ReactNode }
  | { kind: "error"; message?: string; onRetry?: () => void };

export interface ProductShellProps {
  title: string;
  items: readonly ProductRoute[];
  currentItem: string;
  onNavigate: (key: string) => void;
  children: ReactNode;
  locale?: BpmLocale;
  brandLogo?: ReactNode;
  headerActions?: ReactNode;
  /** Auto follows the available container width, including an embedded panel. */
  placement?: "auto" | "bottom" | "side";
  className?: string;
  state?: ProductState;
  /** Independent of state so that cached content remains usable. */
  offline?: boolean;
}

function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const item = event.currentTarget;
  const nav = item.parentElement;
  if (!nav) return;
  const items = Array.from(
    nav.querySelectorAll<HTMLButtonElement>(":scope > button:enabled"),
  );
  const at = items.indexOf(item);
  if (at < 0) return;
  const rtl =
    item.ownerDocument.defaultView?.getComputedStyle(nav).direction === "rtl";
  let next: number;
  switch (event.key) {
    case "Home":
      next = 0;
      break;
    case "End":
      next = items.length - 1;
      break;
    case "ArrowUp":
      next = at - 1;
      break;
    case "ArrowDown":
      next = at + 1;
      break;
    case "ArrowLeft":
      next = at + (rtl ? 1 : -1);
      break;
    case "ArrowRight":
      next = at + (rtl ? -1 : 1);
      break;
    default:
      return;
  }
  event.preventDefault();
  items[(next + items.length) % items.length].focus();
}

/**
 * Controlled product navigation. Route keys remain stable when labels change.
 * Each route owns its subtree; persistent drafts belong in the host.
 */
export function ProductShell({
  title,
  items,
  currentItem,
  onNavigate,
  children,
  locale,
  brandLogo,
  headerActions,
  placement = "auto",
  className = "",
  state = { kind: "ready" },
  offline = false,
}: ProductShellProps) {
  const inherited = useBpmLocale();
  const lang = locale ?? inherited;
  const t = phrases[lang];
  const contentId = useId();
  const main = useRef<HTMLElement>(null);
  const nav = useRef<HTMLElement>(null);
  const previous = useRef(currentItem);
  const itemKeys = items.map((item) => item.key).join("\0");
  // Only scroll the navigation strip itself. scrollIntoView would also move
  // a surrounding document when this shell is embedded inside another view.
  useEffect(() => {
    const strip = nav.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!strip || !active) return;
    function reveal(container: HTMLElement, item: HTMLElement) {
      const area = container.getBoundingClientRect();
      const bounds = item.getBoundingClientRect();
      container.scrollLeft +=
        Math.max(0, bounds.right - area.right) +
        Math.min(0, bounds.left - area.left);
      container.scrollTop +=
        Math.max(0, bounds.bottom - area.bottom) +
        Math.min(0, bounds.top - area.top);
    }
    const show = () => reveal(strip, active);
    show();
    const Observer = strip.ownerDocument.defaultView?.ResizeObserver;
    if (!Observer) return;
    const observer = new Observer(show);
    observer.observe(strip);
    observer.observe(active);
    return () => observer.disconnect();
  }, [
    currentItem,
    locale,
    placement,
    itemKeys,
  ]);
  useEffect(() => {
    const content = main.current;
    if (!content || currentItem === previous.current) return;
    previous.current = currentItem;
    content.scrollTop = 0;
    content.scrollLeft = 0;
    // Do not steal focus on hydration, external URL changes or delayed updates.
    if (nav.current?.contains(content.ownerDocument.activeElement)) {
      content.focus({ preventScroll: true });
    }
  }, [currentItem]);

  const route = items.find((item) => item.key === currentItem);
  if (
    !route ||
    route.disabled ||
    new Set(items.map((item) => item.key)).size !== items.length ||
    items.some((item) => !item.key.trim() || !item.label.trim()) ||
    !title.trim()
  ) {
    throw new Error(
      "ProductShell requires a title, unique named routes and an enabled currentItem.",
    );
  }

  return (
    <BpmI18nProvider locale={lang}>
      <div lang={lang} className={("bpm-shell " + className).trim()}>
        <div className="bpm-shell-frame" data-placement={placement}>
          <a
            className="bpm-shell-skip"
            href={"#" + contentId}
            onClick={(event) => {
              event.preventDefault();
              main.current?.focus();
            }}
          >
            {t.skip}
          </a>
          <header className="bpm-shell-head">
            {brandLogo != null && (
              <span className="bpm-shell-mark" aria-hidden="true">
                {brandLogo}
              </span>
            )}
            <span className="bpm-shell-title">{title}</span>
            <span className="bpm-shell-offline" role="status">
              {offline ? t.offline : null}
            </span>
            {headerActions != null && (
              <div className="bpm-shell-actions">{headerActions}</div>
            )}
          </header>
          <nav ref={nav} className="bpm-shell-nav" aria-label={t.navigation}>
            {items.map((item) => (
              <button
                key={item.key}
                type="button"
                className="bpm-shell-route"
                disabled={item.disabled}
                aria-current={item.key === currentItem ? "page" : undefined}
                onKeyDown={moveFocus}
                onClick={() => {
                  if (item.key !== currentItem) onNavigate(item.key);
                }}
              >
                {item.icon != null && (
                  <span aria-hidden="true">{item.icon}</span>
                )}
                {item.label}
              </button>
            ))}
          </nav>
          <main
            className="bpm-shell-main"
            id={contentId}
            ref={main}
            aria-label={route.label}
            tabIndex={-1}
          >
            <div className="bpm-shell-page" key={route.key}>
              {state.kind === "ready" && children}
              {state.kind === "loading" && (
                <div role="status" className="bpm-shell-state">
                  {state.message || t.loading}
                </div>
              )}
              {state.kind === "empty" && (
                <div className="bpm-shell-state">
                  <EmptyState
                    title={state.title}
                    description={state.description}
                    action={state.action}
                  />
                </div>
              )}
              {state.kind === "error" && (
                <div className="bpm-shell-state">
                  <p role="alert">{state.message || t.error}</p>
                  {state.onRetry && (
                    <button
                      className="bpm-shell-retry"
                      type="button"
                      onClick={state.onRetry}
                    >
                      {t.retry}
                    </button>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </BpmI18nProvider>
  );
}

export type ProductTheme = "system" | "light" | "dark";
export interface ProductSettingsProps {
  /** Supply editorial content in the active language, never generated etymology. */
  nameHistory: string;
  version?: string;
  onLocaleChange?: (locale: BpmLocale) => void;
  theme?: { value: ProductTheme; onChange: (theme: ProductTheme) => void };
  reducedMotion?: { value: boolean; onChange: (enabled: boolean) => void };
  /** Host-specific controls, e.g. backup/export or privacy settings. */
  children?: ReactNode;
}

/** Present only controls wired to the host. Locale comes from ProductShell. */
export function ProductSettings({
  nameHistory,
  version,
  onLocaleChange,
  theme,
  reducedMotion,
  children,
}: ProductSettingsProps) {
  const locale = useBpmLocale();
  const t = phrases[locale];
  const heading = useId();
  return (
    <section className="bpm-settings" aria-labelledby={heading} lang={locale}>
      <h1 id={heading} className="bpm-settings-title">
        {t.settings}
      </h1>
      {onLocaleChange && (
        <label className="bpm-settings-row">
          {t.language}
          <select
            value={locale}
            onChange={(event) =>
              onLocaleChange(event.currentTarget.value as BpmLocale)
            }
          >
            <option value="fr" lang="fr">
              Français
            </option>
            <option value="en" lang="en">
              English
            </option>
          </select>
        </label>
      )}
      {theme && (
        <label className="bpm-settings-row">
          {t.theme}
          <select
            value={theme.value}
            onChange={(event) =>
              theme.onChange(event.currentTarget.value as ProductTheme)
            }
          >
            <option value="system">{t.system}</option>
            <option value="light">{t.light}</option>
            <option value="dark">{t.dark}</option>
          </select>
        </label>
      )}
      {reducedMotion && (
        <label className="bpm-settings-row">
          {t.reduceMotion}
          <input
            type="checkbox"
            checked={reducedMotion.value}
            onChange={(event) =>
              reducedMotion.onChange(event.currentTarget.checked)
            }
          />
        </label>
      )}
      {children}
      <h2 className="bpm-settings-history">{t.history}</h2>
      <p className="bpm-settings-story">{nameHistory}</p>
      {version && <p className="bpm-settings-version">Version {version}</p>}
    </section>
  );
}
