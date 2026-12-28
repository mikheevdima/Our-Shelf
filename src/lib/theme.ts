/**
 * Цветовая тема приложения (docs/spec.md, раздел 13).
 *
 * Здесь только браузерные API без React: модуль импортируется и серверным
 * `layout.tsx` (нужна строка inline-скрипта), и клиентскими компонентами.
 * Любое обращение к window/document — только внутри функций.
 *
 * Хранение: localStorage["our-shelf-theme"] = "light" | "dark" | "system".
 * Применение: атрибут data-theme="light" | "dark" на <html> (CSS-переменные
 * объявлены в src/app/globals.css). «system» разрешается через
 * matchMedia("(prefers-color-scheme: dark)") и обновляется по событию change.
 */

export const THEME_STORAGE_KEY = "our-shelf-theme";
export const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export type ThemeSnapshot = Readonly<{
  /** Что выбрал пользователь; при отсутствии/некорректном значении — "light". */
  preference: ThemePreference;
  /** Что фактически применено к документу: "light" или "dark". */
  resolved: ResolvedTheme;
}>;

export const THEME_OPTIONS: ReadonlyArray<
  Readonly<{ value: ThemePreference; label: string }>
> = [
  { value: "light", label: "Светлая" },
  { value: "dark", label: "Тёмная" },
  { value: "system", label: "Системная" },
];

/** Снимок для серверного рендера и гидратации — всегда «Светлая». */
const DEFAULT_SNAPSHOT: ThemeSnapshot = Object.freeze({
  preference: "light",
  resolved: "light",
});

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "system") return systemPrefersDark ? "dark" : "light";
  return preference;
}

/**
 * Блокирующий inline-скрипт для <head> корневого layout.
 *
 * Выполняется синхронно до отрисовки тела и выставляет data-theme на <html>,
 * поэтому сохранённая тёмная тема применяется без вспышки светлой. Повторяет
 * правила isThemePreference/resolveTheme вручную: бандл к этому моменту ещё
 * не загружен. Любая ошибка (недоступный localStorage, отсутствие matchMedia)
 * приводит к светлой теме и не выбрасывается наружу.
 */
export const THEME_INIT_SCRIPT =
  `(function(){var p="light";try{var s=window.localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY,
  )});if(s==="light"||s==="dark"||s==="system")p=s}catch(e){}` +
  `var t=p;if(p==="system"){t="light";try{if(window.matchMedia&&window.matchMedia(${JSON.stringify(
    DARK_MEDIA_QUERY,
  )}).matches)t="dark"}catch(e){}}` +
  `document.documentElement.setAttribute("data-theme",t)})();`;

/* -------------------------------------------------------------------------- */
/* Клиентское хранилище состояния темы                                         */
/* -------------------------------------------------------------------------- */

let currentSnapshot: ThemeSnapshot | null = null;
let mediaQueryList: MediaQueryList | null = null;
let mediaListenerAttached = false;
let syncStarted = false;

const subscribers = new Set<() => void>();

function getMediaQueryList(): MediaQueryList | null {
  if (mediaQueryList) return mediaQueryList;
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  try {
    mediaQueryList = window.matchMedia(DARK_MEDIA_QUERY);
  } catch {
    mediaQueryList = null;
  }
  return mediaQueryList;
}

function readStoredPreference(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "light";
  } catch {
    // localStorage недоступен (private mode, SecurityError) — светлая тема.
    return "light";
  }
}

function systemPrefersDark(): boolean {
  try {
    return getMediaQueryList()?.matches === true;
  } catch {
    return false;
  }
}

function buildSnapshot(): ThemeSnapshot {
  const preference = readStoredPreference();
  return { preference, resolved: resolveTheme(preference, systemPrefersDark()) };
}

function applyResolvedTheme(resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", resolved);
}

function notifySubscribers(): void {
  subscribers.forEach((listener) => listener());
}

/**
 * Заменяет снимок, только если он изменился (иначе useSyncExternalStore
 * получил бы новый объект на каждый вызов getSnapshot). Возвращает true,
 * если значение действительно изменилось.
 */
function commitSnapshot(next: ThemeSnapshot): boolean {
  if (
    currentSnapshot &&
    currentSnapshot.preference === next.preference &&
    currentSnapshot.resolved === next.resolved
  ) {
    return false;
  }
  currentSnapshot = next;
  return true;
}

/** Живое обновление при смене темы ОС — только пока выбрана «Системная». */
function onSystemThemeChange(event: MediaQueryListEvent): void {
  if (currentSnapshot?.preference !== "system") return;
  const resolved: ResolvedTheme = event.matches ? "dark" : "light";
  if (currentSnapshot.resolved === resolved) return;
  currentSnapshot = { preference: "system", resolved };
  applyResolvedTheme(resolved);
  notifySubscribers();
}

/**
 * Подписка на matchMedia существует, только пока действует «Системная».
 * После явного выбора «Светлой» или «Тёмной» слушатель снимается (13.3).
 */
function updateMediaListener(): void {
  const mq = getMediaQueryList();
  if (!mq) return;
  const shouldListen = currentSnapshot?.preference === "system";

  if (shouldListen && !mediaListenerAttached) {
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onSystemThemeChange);
    } else {
      // Старые Safari (< 14): только addListener/removeListener.
      mq.addListener(onSystemThemeChange);
    }
    mediaListenerAttached = true;
  } else if (!shouldListen && mediaListenerAttached) {
    if (typeof mq.removeEventListener === "function") {
      mq.removeEventListener("change", onSystemThemeChange);
    } else {
      mq.removeListener(onSystemThemeChange);
    }
    mediaListenerAttached = false;
  }
}

/** Синхронизация между вкладками: ключ our-shelf-theme изменили в другой вкладке. */
function onStorageChange(event: StorageEvent): void {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
  refreshFromEnvironment();
}

function refreshFromEnvironment(): void {
  if (typeof window === "undefined") return;
  const next = buildSnapshot();
  const changed = commitSnapshot(next);
  applyResolvedTheme(next.resolved);
  updateMediaListener();
  if (changed) notifySubscribers();
}

/**
 * Запускает глобальные слушатели (matchMedia, storage) один раз на документ.
 * Вызывается при первой подписке — ThemeSync смонтирован в корневом layout,
 * поэтому «Системная» следует за ОС на любом экране, а не только на /family.
 */
function startSync(): void {
  if (syncStarted || typeof window === "undefined") return;
  syncStarted = true;
  const next = buildSnapshot();
  commitSnapshot(next);
  applyResolvedTheme(next.resolved);
  updateMediaListener();
  window.addEventListener("storage", onStorageChange);
}

/** Снимок состояния для useSyncExternalStore на клиенте. */
export function getThemeSnapshot(): ThemeSnapshot {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  if (!currentSnapshot) {
    // До первой подписки (например, клиентский рендер до эффекта) читаем
    // актуальное состояние из localStorage/matchMedia.
    currentSnapshot = buildSnapshot();
  }
  return currentSnapshot;
}

/** Снимок для серверного рендера и гидратации: всегда «Светлая». */
export function getServerThemeSnapshot(): ThemeSnapshot {
  return DEFAULT_SNAPSHOT;
}

/** Подписка для useSyncExternalStore. Слушатели живут до перезагрузки страницы. */
export function subscribeTheme(listener: () => void): () => void {
  subscribers.add(listener);
  startSync();
  return () => {
    subscribers.delete(listener);
  };
}

/**
 * Явный выбор темы: пишет в localStorage (если доступен), сразу применяет
 * палитру и переключает/снимает подписку на системную тему.
 */
export function setThemePreference(preference: ThemePreference): void {
  if (typeof window === "undefined" || !isThemePreference(preference)) return;
  startSync();
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // localStorage недоступен — выбор всё равно применяется до перезагрузки.
  }
  const next: ThemeSnapshot = {
    preference,
    resolved: resolveTheme(preference, systemPrefersDark()),
  };
  const changed = commitSnapshot(next);
  applyResolvedTheme(next.resolved);
  updateMediaListener();
  if (changed) notifySubscribers();
}
