import { useSyncExternalStore } from 'react';
import type { MetricsEvent, MetricsState, SectionConfig, SectionMetricsStatus } from './types';

const MAX_EVENTS = 220;
const APP_START = performance.now();

const listeners = new Set<() => void>();
let eventCounter = 0;

let state: MetricsState = {
  totalSections: 0,
  sections: {},
  apiCallsStarted: 0,
  apiCallsCompleted: 0,
  lazyModulesLoaded: 0,
  lazyModuleRegistry: {},
  events: [],
  timing: {
    appStartAt: APP_START,
    initialRenderAt: null,
    firstMountAt: null,
    firstApiCallAt: null,
    nthMountAt: null,
    nthMountTarget: 10,
  },
};

function emit(): void {
  listeners.forEach((listener) => listener());
}

function pushEvent(label: string): MetricsEvent[] {
  const nextEvent: MetricsEvent = {
    id: ++eventCounter,
    timestamp: Date.now(),
    label,
  };
  return [...state.events, nextEvent].slice(-MAX_EVENTS);
}

function updateState(next: Partial<MetricsState>): void {
  state = {
    ...state,
    ...next,
  };
  emit();
}

function updateSection(sectionId: string, update: Partial<SectionMetricsStatus>, eventLabel?: string): void {
  const currentSection = state.sections[sectionId];
  if (!currentSection) {
    return;
  }

  const sections = {
    ...state.sections,
    [sectionId]: {
      ...currentSection,
      ...update,
    },
  };

  updateState({
    sections,
    events: eventLabel ? pushEvent(eventLabel) : state.events,
  });
}

function mountedCount(): number {
  return Object.values(state.sections).filter((section) => section.mounted).length;
}

export const metricsStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): MetricsState {
    return state;
  },

  initializeSections(sectionConfigs: SectionConfig[], nthMountTarget = 12): void {
    const sections = sectionConfigs.reduce<Record<string, SectionMetricsStatus>>((accumulator, config) => {
      accumulator[config.sectionId] = {
        sectionId: config.sectionId,
        sectionType: config.sectionType,
        visible: false,
        mounted: false,
        fetchStarted: false,
        fetchCompleted: false,
        fetchDurationMs: null,
        fetchError: null,
      };
      return accumulator;
    }, {});

    state = {
      ...state,
      totalSections: sectionConfigs.length,
      sections,
      apiCallsStarted: 0,
      apiCallsCompleted: 0,
      lazyModulesLoaded: 0,
      lazyModuleRegistry: {},
      events: pushEvent(`Initialized ${sectionConfigs.length} sections`),
      timing: {
        ...state.timing,
        initialRenderAt: null,
        firstMountAt: null,
        firstApiCallAt: null,
        nthMountAt: null,
        nthMountTarget,
      },
    };

    emit();
  },

  markInitialRender(): void {
    if (state.timing.initialRenderAt !== null) {
      return;
    }

    updateState({
      timing: {
        ...state.timing,
        initialRenderAt: performance.now(),
      },
      events: pushEvent('App initial render completed'),
    });
  },

  markSectionVisible(sectionId: string): void {
    const section = state.sections[sectionId];
    if (!section || section.visible) {
      return;
    }

    updateSection(sectionId, { visible: true }, `[${sectionId}] observer visible`);
  },

  markSectionMounted(sectionId: string): void {
    const section = state.sections[sectionId];
    if (!section || section.mounted) {
      return;
    }

    const now = performance.now();
    const timing = {
      ...state.timing,
      firstMountAt: state.timing.firstMountAt ?? now,
    };

    const nextMountedCount = mountedCount() + 1;
    if (timing.nthMountAt === null && nextMountedCount >= timing.nthMountTarget) {
      timing.nthMountAt = now;
    }

    state = {
      ...state,
      timing,
    };

    updateSection(sectionId, { mounted: true }, `[${sectionId}] mounted`);
  },

  markFetchStarted(sectionId: string): void {
    const section = state.sections[sectionId];
    if (!section || section.fetchStarted) {
      return;
    }

    const now = performance.now();
    updateState({
      sections: {
        ...state.sections,
        [sectionId]: {
          ...section,
          fetchStarted: true,
        },
      },
      apiCallsStarted: state.apiCallsStarted + 1,
      timing: {
        ...state.timing,
        firstApiCallAt: state.timing.firstApiCallAt ?? now,
      },
      events: pushEvent(`[${sectionId}] fetch started`),
    });
  },

  markFetchCompleted(sectionId: string, durationMs: number, error?: string): void {
    const section = state.sections[sectionId];
    if (!section || section.fetchCompleted) {
      return;
    }

    updateState({
      sections: {
        ...state.sections,
        [sectionId]: {
          ...section,
          fetchCompleted: true,
          fetchDurationMs: Math.round(durationMs),
          fetchError: error ?? null,
        },
      },
      apiCallsCompleted: state.apiCallsCompleted + 1,
      events: pushEvent(
        error
          ? `[${sectionId}] fetch failed in ${Math.round(durationMs)}ms`
          : `[${sectionId}] fetch completed in ${Math.round(durationMs)}ms`
      ),
    });
  },

  markLazyModuleLoaded(moduleName: string): void {
    if (state.lazyModuleRegistry[moduleName]) {
      return;
    }

    updateState({
      lazyModuleRegistry: {
        ...state.lazyModuleRegistry,
        [moduleName]: true,
      },
      lazyModulesLoaded: state.lazyModulesLoaded + 1,
      events: pushEvent(`Lazy module loaded: ${moduleName}`),
    });
  },

  addEvent(message: string): void {
    updateState({
      events: pushEvent(message),
    });
  },
};

export function useMetricsState(): MetricsState {
  return useSyncExternalStore(metricsStore.subscribe, metricsStore.getSnapshot, metricsStore.getSnapshot);
}

export interface DerivedMetrics {
  sectionsSeen: number;
  sectionsMounted: number;
  sectionsNotMounted: number;
  sectionsNeverFetched: number;
  averageApiDurationMs: number;
}

export function deriveMetrics(metricsState: MetricsState): DerivedMetrics {
  const sectionStatuses = Object.values(metricsState.sections);
  const completedDurations = sectionStatuses
    .map((section) => section.fetchDurationMs)
    .filter((duration): duration is number => duration !== null);

  const averageApiDurationMs =
    completedDurations.length > 0
      ? Math.round(completedDurations.reduce((sum, duration) => sum + duration, 0) / completedDurations.length)
      : 0;

  return {
    sectionsSeen: sectionStatuses.filter((section) => section.visible).length,
    sectionsMounted: sectionStatuses.filter((section) => section.mounted).length,
    sectionsNotMounted: sectionStatuses.filter((section) => !section.mounted).length,
    sectionsNeverFetched: sectionStatuses.filter((section) => !section.fetchStarted).length,
    averageApiDurationMs,
  };
}
