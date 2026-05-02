import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { metricsStore } from './api/metrics-store';
import type { BaseSectionProps, SectionConfig, SectionType } from './api/types';
import type { SectionComponentMap } from './view-types';

type LazySectionComponent = LazyExoticComponent<ComponentType<BaseSectionProps>>;

function lazyTracked(moduleName: string, loader: () => Promise<{ default: ComponentType<BaseSectionProps> }>): LazySectionComponent {
  return lazy(async () => {
    const module = await loader();
    metricsStore.markLazyModuleLoaded(moduleName);
    return module;
  });
}

const ExecutiveSummarySection = lazyTracked('ExecutiveSummarySection', () => import('./sections/executive-summary-section'));
const PerformanceSection = lazyTracked('PerformanceSection', () => import('./sections/performance-section'));
const InsightsSection = lazyTracked('InsightsSection', () => import('./sections/insights-section'));
const AnalyticsSection = lazyTracked('AnalyticsSection', () => import('./sections/analytics-section'));
const NotesSection = lazyTracked('NotesSection', () => import('./sections/notes-section'));

export const SECTION_COMPONENTS: SectionComponentMap = {
  'executive-summary': ExecutiveSummarySection,
  performance: PerformanceSection,
  insights: InsightsSection,
  analytics: AnalyticsSection,
  notes: NotesSection,
};

const SECTION_SEQUENCE: SectionType[] = [
  'executive-summary',
  'performance',
  'insights',
  'analytics',
  'notes',
  'insights',
  'performance',
  'notes',
  'analytics',
  'executive-summary',
  'analytics',
  'notes',
  'performance',
  'insights',
  'executive-summary',
  'notes',
  'analytics',
  'performance',
  'executive-summary',
  'insights',
  'notes',
  'performance',
  'analytics',
  'executive-summary',
  'insights',
  'performance',
  'notes',
  'analytics',
  'executive-summary',
  'notes',
  'insights',
  'performance',
  'analytics',
  'notes',
  'executive-summary',
  'insights',
];

const SECTION_TYPE_TITLE: Record<SectionType, string> = {
  'executive-summary': 'Executive Summary',
  performance: 'Performance',
  insights: 'Insights',
  analytics: 'Analytics',
  notes: 'Notes',
};

const SECTION_PLACEHOLDER_HEIGHT: Record<SectionType, number> = {
  'executive-summary': 420,
  performance: 520,
  insights: 500,
  analytics: 540,
  notes: 520,
};

export const SECTIONS: SectionConfig[] = SECTION_SEQUENCE.map((sectionType, index) => {
  const sectionNumber = String(index + 1).padStart(2, '0');
  return {
    sectionId: `section-${sectionNumber}`,
    sectionType,
    title: `${SECTION_TYPE_TITLE[sectionType]} ${sectionNumber}`,
    placeholderHeight: SECTION_PLACEHOLDER_HEIGHT[sectionType],
  };
});
