import type { ViewMode } from '../view-types';

export const DEFAULT_VIEW_MODE: ViewMode = 'infinite';
export const VIEW_MODE_QUERY_PARAM = 'mode';

const VALID_MODES: Record<ViewMode, true> = {
  infinite: true,
  tabs: true,
};

export type ViewModePersistenceKind = 'url' | 'local-storage' | 'api';

export interface ViewModeContract {
  defaultMode: ViewMode;
  strategy: ViewModePersistenceKind;
  getMode(): ViewMode;
  setMode(mode: ViewMode): void;
  subscribe(listener: (mode: ViewMode) => void): () => void;
}

function parseMode(rawValue: string | null): ViewMode | null {
  if (!rawValue) {
    return null;
  }

  return rawValue in VALID_MODES ? (rawValue as ViewMode) : null;
}

function getModeFromUrl(): ViewMode | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const params = new URLSearchParams(window.location.search);
  return parseMode(params.get(VIEW_MODE_QUERY_PARAM));
}

function setModeInUrl(mode: ViewMode): void {
  if (typeof window === 'undefined') {
    return;
  }

  const url = new URL(window.location.href);
  url.searchParams.set(VIEW_MODE_QUERY_PARAM, mode);
  window.history.replaceState({}, '', url);
}

function subscribeToUrlMode(listener: (mode: ViewMode) => void): () => void {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  const handlePopState = (): void => {
    listener(getModeFromUrl() ?? DEFAULT_VIEW_MODE);
  };

  window.addEventListener('popstate', handlePopState);

  return () => {
    window.removeEventListener('popstate', handlePopState);
  };
}

// TODO(local-storage-persistence): Add `getModeFromLocalStorage` and `setModeInLocalStorage`.
// TODO(api-persistence): Add `getModeFromApi` and `setModeInApi` once backend contract exists.
// Keep this object as the single mode-persistence contract used by App.
export const viewModeContract: ViewModeContract = {
  defaultMode: DEFAULT_VIEW_MODE,
  strategy: 'url',
  getMode(): ViewMode {
    return getModeFromUrl() ?? DEFAULT_VIEW_MODE;
  },
  setMode(mode: ViewMode): void {
    setModeInUrl(mode);
  },
  subscribe(listener: (mode: ViewMode) => void): () => void {
    return subscribeToUrlMode(listener);
  },
};
