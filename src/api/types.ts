export type SectionType =
  | 'executive-summary'
  | 'performance'
  | 'insights'
  | 'analytics'
  | 'notes';

export interface BaseSectionProps {
  sectionId: string;
}

export interface SectionConfig {
  sectionId: string;
  title: string;
  sectionType: SectionType;
  placeholderHeight: number;
}

export interface ExecutiveSummaryPayload {
  sectionId: string;
  heading: string;
  highlights: string[];
  paragraphs: string[];
}

export interface PerformanceRow {
  id: string;
  label: string;
  current: number;
  target: number;
  trend: number;
  utilizationPct: number;
}

export interface PerformancePayload {
  sectionId: string;
  timeframe: string;
  rows: PerformanceRow[];
}

export interface InsightItem {
  id: string;
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  confidencePct: number;
}

export interface InsightsPayload {
  sectionId: string;
  focusArea: string;
  items: InsightItem[];
}

export interface AnalyticsCard {
  id: string;
  metric: string;
  score: number;
  deltaPct: number;
  status: 'stable' | 'watch' | 'critical';
  progressPct: number;
}

export interface AnalyticsPayload {
  sectionId: string;
  segment: string;
  cards: AnalyticsCard[];
}

export interface NoteEntry {
  id: string;
  title: string;
  body: string;
  tags: string[];
}

export interface NotesPayload {
  sectionId: string;
  author: string;
  entries: NoteEntry[];
  checklist: string[];
}

export interface SectionMetricsStatus {
  sectionId: string;
  sectionType: SectionType;
  visible: boolean;
  mounted: boolean;
  fetchStarted: boolean;
  fetchCompleted: boolean;
  fetchDurationMs: number | null;
  fetchError: string | null;
}

export interface MetricsEvent {
  id: number;
  timestamp: number;
  label: string;
}

export interface MetricsTiming {
  appStartAt: number;
  initialRenderAt: number | null;
  firstMountAt: number | null;
  firstApiCallAt: number | null;
  nthMountAt: number | null;
  nthMountTarget: number;
}

export interface MetricsState {
  totalSections: number;
  sections: Record<string, SectionMetricsStatus>;
  apiCallsStarted: number;
  apiCallsCompleted: number;
  lazyModulesLoaded: number;
  lazyModuleRegistry: Record<string, boolean>;
  events: MetricsEvent[];
  timing: MetricsTiming;
}
