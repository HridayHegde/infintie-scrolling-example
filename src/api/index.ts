import type {
  AnalyticsPayload,
  ExecutiveSummaryPayload,
  InsightItem,
  InsightsPayload,
  NoteEntry,
  NotesPayload,
  PerformancePayload,
  PerformanceRow,
} from './types';

export const USE_REAL_API = false;

function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash +=
      (hash << 1) +
      (hash << 4) +
      (hash << 7) +
      (hash << 8) +
      (hash << 24);
  }
  return hash >>> 0;
}

function createRng(seedValue: number): () => number {
  let seed = seedValue >>> 0;
  return () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function delayFor(sectionId: string, channel: number): number {
  const rng = createRng(hashString(`${sectionId}-${channel}`));
  return 500 + Math.floor(rng() * 1301);
}

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Network request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

function choose<T>(options: T[], rng: () => number): T {
  const index = Math.floor(rng() * options.length);
  return options[index] as T;
}

function paragraphFor(sectionId: string, index: number, rng: () => number): string {
  const subjects = ['Latency profile', 'Cache pressure', 'Render throughput', 'IO cadence', 'Hydration footprint'];
  const verbs = ['stabilized', 'drifted', 'improved', 'degraded', 'normalized'];
  const qualifiers = [
    'under synthetic batch pressure',
    'during viewport churn',
    'while mount concurrency peaked',
    'after payload inflation checks',
    'through isolated section fetching',
  ];

  const sample = (20 + Math.floor(rng() * 40)).toFixed(2);
  return `Section ${sectionId} paragraph ${index + 1}: ${choose(subjects, rng)} ${choose(verbs, rng)} ${choose(
    qualifiers,
    rng
  )}. Sample size ${sample}k records, with deterministic variance tuned for lazy-load stress validation.`;
}

function sentenceFor(sectionId: string, rng: () => number): string {
  const pivots = ['mount sequencing', 'observer buffering', 'chunk acquisition', 'request isolation', 'paint timing'];
  const outcomes = ['held steady', 'showed variance', 'improved by trend', 'remained neutral', 'requires watch'];
  return `For ${sectionId}, ${choose(pivots, rng)} ${choose(outcomes, rng)}.`;
}

function insightDescription(sectionId: string, index: number, rng: () => number): string {
  const fragments = ['scroll bursts', 'layout pressure', 'payload fan-out', 'request contention', 'edge jitter'];
  return `Insight ${index + 1} in ${sectionId} highlights ${choose(fragments, rng)} and suggests threshold adjustments on deferred mounts.`;
}

function noteBody(sectionId: string, index: number, rng: () => number): string {
  const concerns = ['heap retention', 'observer churn', 'network cadence', 'layout recalc', 'reconciliation depth'];
  const actions = ['tighten placeholders', 'audit memoization', 'inspect chunk boundaries', 'review suspense fallback', 'collect flamecharts'];

  return `Note ${index + 1} for ${sectionId} tracks ${choose(concerns, rng)} during long-scroll replay. Proposed action: ${choose(
    actions,
    rng
  )}, then compare before/after mount and fetch timings.`;
}

/**
 * Fetches summary text data for one executive-summary section instance.
 *
 * @returns {Promise<ExecutiveSummaryPayload>} Object with:
 * - `sectionId`: section instance id
 * - `heading`: section title text
 * - `highlights`: short key-point strings
 * - `paragraphs`: long-form content for stress rendering
 */
export async function getExecutiveSummary(sectionId: string): Promise<ExecutiveSummaryPayload> {
  const rng = createRng(hashString(`exec-${sectionId}`));
  const delay = delayFor(sectionId, 1);
  await sleep(delay);

  let remoteSeedText = '';
  if (USE_REAL_API) {
    const article = await fetchJson<{ title: string; body: string }>(
      `https://jsonplaceholder.typicode.com/posts/${(hashString(sectionId) % 90) + 1}`
    );
    remoteSeedText = `${article.title}. ${article.body}`;
  }

  const paragraphCount = 18 + Math.floor(rng() * 12);
  const paragraphs = Array.from({ length: paragraphCount }, (_, index) => {
    const base = paragraphFor(sectionId, index, rng);
    if (!USE_REAL_API || index > 2) {
      return base;
    }
    return `${base} Real API context: ${remoteSeedText}`;
  });

  const highlights = Array.from({ length: 6 }, () => sentenceFor(sectionId, rng));

  return {
    sectionId,
    heading: `Executive Summary ${sectionId}`,
    highlights,
    paragraphs,
  };
}

/**
 * Fetches chart-like row data for one performance section instance.
 *
 * @returns {Promise<PerformancePayload>} Object with:
 * - `sectionId`: section instance id
 * - `timeframe`: display label for the sample window
 * - `rows`: metric rows with current/target/trend/utilization
 */
export async function getPerformance(sectionId: string): Promise<PerformancePayload> {
  const rng = createRng(hashString(`perf-${sectionId}`));
  const delay = delayFor(sectionId, 2);
  await sleep(delay);

  let remoteScale = 1;
  if (USE_REAL_API) {
    const todo = await fetchJson<{ id: number }>(
      `https://jsonplaceholder.typicode.com/todos/${(hashString(sectionId) % 150) + 1}`
    );
    remoteScale = 1 + (todo.id % 10) / 100;
  }

  const rows: PerformanceRow[] = Array.from({ length: 24 + Math.floor(rng() * 17) }, (_, index) => {
    const base = 55 + rng() * 45;
    const target = 70 + rng() * 30;
    const current = Math.min(100, base * remoteScale);
    const trend = -8 + rng() * 16;

    return {
      id: `${sectionId}-perf-row-${index + 1}`,
      label: `Pipeline ${index + 1}`,
      current: Number(current.toFixed(2)),
      target: Number(target.toFixed(2)),
      trend: Number(trend.toFixed(2)),
      utilizationPct: Math.min(100, Math.round((current / target) * 100)),
    };
  });

  return {
    sectionId,
    timeframe: `${2024 + Math.floor(rng() * 3)} Q${1 + Math.floor(rng() * 4)}`,
    rows,
  };
}

/**
 * Fetches card-grid insight data for one insights section instance.
 *
 * @returns {Promise<InsightsPayload>} Object with:
 * - `sectionId`: section instance id
 * - `focusArea`: display grouping label
 * - `items`: insight cards with title/description/impact/confidence
 */
export async function getInsights(sectionId: string): Promise<InsightsPayload> {
  const rng = createRng(hashString(`insight-${sectionId}`));
  const delay = delayFor(sectionId, 3);
  await sleep(delay);

  let remotePrefix = 'Local';
  if (USE_REAL_API) {
    const user = await fetchJson<{ username: string }>(
      `https://jsonplaceholder.typicode.com/users/${(hashString(sectionId) % 10) + 1}`
    );
    remotePrefix = user.username;
  }

  const impactOptions: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
  const items: InsightItem[] = Array.from({ length: 20 + Math.floor(rng() * 17) }, (_, index) => ({
    id: `${sectionId}-insight-${index + 1}`,
    title: `${remotePrefix} Insight ${index + 1}`,
    description: insightDescription(sectionId, index, rng),
    impact: choose(impactOptions, rng),
    confidencePct: 50 + Math.round(rng() * 50),
  }));

  return {
    sectionId,
    focusArea: `Behavior sweep ${1 + Math.floor(rng() * 8)}`,
    items,
  };
}

/**
 * Fetches detailed analytics card data for one analytics section instance.
 *
 * @returns {Promise<AnalyticsPayload>} Object with:
 * - `sectionId`: section instance id
 * - `segment`: display segment label
 * - `cards`: metric cards with score/delta/status/progress
 */
export async function getAnalytics(sectionId: string): Promise<AnalyticsPayload> {
  const rng = createRng(hashString(`analytics-${sectionId}`));
  const delay = delayFor(sectionId, 4);
  await sleep(delay);

  let remoteOffset = 0;
  if (USE_REAL_API) {
    const comment = await fetchJson<{ id: number }>(
      `https://jsonplaceholder.typicode.com/comments/${(hashString(sectionId) % 400) + 1}`
    );
    remoteOffset = comment.id % 8;
  }

  const statusOptions: Array<'stable' | 'watch' | 'critical'> = ['stable', 'watch', 'critical'];
  const cards = Array.from({ length: 22 + Math.floor(rng() * 17) }, (_, index) => {
    const score = 45 + Math.round(rng() * 55);
    const progressPct = Math.min(100, Math.max(5, score - 15 + remoteOffset));
    return {
      id: `${sectionId}-analytic-${index + 1}`,
      metric: `Signal ${index + 1}`,
      score,
      deltaPct: Number((-12 + rng() * 24).toFixed(2)),
      status: choose(statusOptions, rng),
      progressPct,
    };
  });

  return {
    sectionId,
    segment: `Segment-${1 + Math.floor(rng() * 9)}`,
    cards,
  };
}

/**
 * Fetches long-form notes and checklist data for one notes section instance.
 *
 * @returns {Promise<NotesPayload>} Object with:
 * - `sectionId`: section instance id
 * - `author`: notes author label
 * - `entries`: note blocks with title/body/tags
 * - `checklist`: validation checklist lines
 */
export async function getNotes(sectionId: string): Promise<NotesPayload> {
  const rng = createRng(hashString(`notes-${sectionId}`));
  const delay = delayFor(sectionId, 5);
  await sleep(delay);

  let remoteAuthor = 'Local Analyst';
  if (USE_REAL_API) {
    const user = await fetchJson<{ name: string }>(
      `https://jsonplaceholder.typicode.com/users/${(hashString(sectionId) % 10) + 1}`
    );
    remoteAuthor = user.name;
  }

  const entries: NoteEntry[] = Array.from({ length: 16 + Math.floor(rng() * 15) }, (_, index) => ({
    id: `${sectionId}-note-${index + 1}`,
    title: `Operational Note ${index + 1}`,
    body: noteBody(sectionId, index, rng),
    tags: ['load-test', 'scroll', `batch-${1 + (index % 5)}`],
  }));

  const checklist = Array.from({ length: 12 }, (_, index) => `Validation step ${index + 1} for ${sectionId}`);

  return {
    sectionId,
    author: remoteAuthor,
    entries,
    checklist,
  };
}
