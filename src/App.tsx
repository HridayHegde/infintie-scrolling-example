import { lazy, useEffect, type ComponentType, type LazyExoticComponent } from 'react';
import { Alert, AppShell, Badge, Card, Container, Divider, Group, Stack, Text, Title } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { USE_REAL_API } from './api';
import { metricsStore } from './api/metricsStore';
import type { BaseSectionProps, SectionConfig, SectionType } from './api/types';
import { LazySection } from './components/LazySection';
import { MetricsPanel } from './components/MetricsPanel';

type LazySectionComponent = LazyExoticComponent<ComponentType<BaseSectionProps>>;

function lazyTracked(moduleName: string, loader: () => Promise<{ default: ComponentType<BaseSectionProps> }>): LazySectionComponent {
  return lazy(async () => {
    const module = await loader();
    metricsStore.markLazyModuleLoaded(moduleName);
    return module;
  });
}

const ExecutiveSummarySection = lazyTracked('ExecutiveSummarySection', () => import('./sections/ExecutiveSummarySection'));
const PerformanceSection = lazyTracked('PerformanceSection', () => import('./sections/PerformanceSection'));
const InsightsSection = lazyTracked('InsightsSection', () => import('./sections/InsightsSection'));
const AnalyticsSection = lazyTracked('AnalyticsSection', () => import('./sections/AnalyticsSection'));
const NotesSection = lazyTracked('NotesSection', () => import('./sections/NotesSection'));

const SECTION_COMPONENTS: Record<SectionType, LazySectionComponent> = {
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

const SECTIONS: SectionConfig[] = SECTION_SEQUENCE.map((sectionType, index) => {
  const sectionNumber = String(index + 1).padStart(2, '0');
  return {
    sectionId: `section-${sectionNumber}`,
    sectionType,
    title: `${SECTION_TYPE_TITLE[sectionType]} ${sectionNumber}`,
    placeholderHeight: SECTION_PLACEHOLDER_HEIGHT[sectionType],
  };
});

export function App(): JSX.Element {
  const isSmallScreen = useMediaQuery('(max-width: 1024px)');

  useEffect(() => {
    metricsStore.initializeSections(SECTIONS, 12);
  }, []);

  useEffect(() => {
    metricsStore.markInitialRender();
    metricsStore.addEvent('Verification guidance rendered');
  }, []);

  return (
    <AppShell padding={{ base: 'sm', md: 'lg' }}>
      <AppShell.Main>
        <MetricsPanel />

        <Container
          size="lg"
          style={{
            paddingRight: isSmallScreen ? undefined : 452,
            paddingBottom: isSmallScreen ? 400 : 64,
          }}
        >
          <Stack gap="xl">
            <Card withBorder shadow="md" radius="md" p="lg">
              <Stack gap="md">
                <Group justify="space-between" align="center">
                  <Title order={2}>Lazy Loading + Fetch-on-Visible Verification</Title>
                  <Badge color={USE_REAL_API ? 'orange' : 'teal'}>{USE_REAL_API ? 'Real API mode' : 'Mock API mode'}</Badge>
                </Group>

                <Alert color="blue" title="Verification card">
                  This page intentionally avoids page-level section data fetching and uses section-level mounts/fetches only.
                </Alert>

                <Text size="sm">1. If a section is not mounted and API has not started, fetch-on-visible behavior is working.</Text>
                <Text size="sm">
                  2. If lazy chunks appear in Network only when reaching sections, lazy loading is working as expected.
                </Text>
                <Text size="sm">
                  3. If all chunks load at startup, something in the app setup or build pipeline is defeating lazy loading.
                </Text>
                <Text size="sm">
                  4. In micro frontend setups, remote bootstrap code may still load earlier depending on host behavior.
                </Text>

                <Divider />

                {/* UI-only metrics are not absolute proof; browser devtools remain the source of truth for chunk/data timing. */}
                <Text size="sm" c="dimmed">
                  Use the browser Network tab to inspect chunk requests, the Performance tab for scripting/paint, and the live panel for
                  observer/mount/fetch state transitions.
                </Text>
              </Stack>
            </Card>

            {SECTIONS.map((sectionConfig) => {
              const SectionComponent = SECTION_COMPONENTS[sectionConfig.sectionType];

              return (
                <LazySection
                  key={sectionConfig.sectionId}
                  sectionId={sectionConfig.sectionId}
                  sectionType={sectionConfig.sectionType}
                  title={sectionConfig.title}
                  placeholderHeight={sectionConfig.placeholderHeight}
                >
                  <SectionComponent sectionId={sectionConfig.sectionId} />
                </LazySection>
              );
            })}
          </Stack>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
