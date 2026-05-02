import { useEffect, useLayoutEffect, useState } from 'react';
import { AppShell, Container, Group, Stack, Title } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { metricsStore } from './api/metrics-store';
import { InfiniteSectionsView } from './components/infinite-sections-view';
import { MetricsPanel } from './components/metrics-panel';
import { TabsSectionsView } from './components/tabs-sections-view';
import { VerificationCard } from './components/verification-card';
import { ViewModeSwitcher } from './components/view-mode-switcher';
import { SECTION_COMPONENTS, SECTIONS } from './section-registry';
import { viewModeContract } from './state/view-mode-contract';
import type { ViewMode } from './view-types';

const DEFAULT_TAB_SECTION_ID = SECTIONS[0]?.sectionId ?? '';

export function App(): JSX.Element {
  const isSmallScreen = useMediaQuery('(max-width: 1024px)');
  const [viewMode, setViewMode] = useState<ViewMode>(() => viewModeContract.getMode());

  useLayoutEffect(() => {
    metricsStore.initializeSections(SECTIONS, 12);
    metricsStore.markInitialRender();
    metricsStore.addEvent(`Mode initialized: ${viewMode}`);
  }, [viewMode]);

  useEffect(() => viewModeContract.subscribe(setViewMode), []);

  const handleModeChange = (mode: ViewMode): void => {
    setViewMode(mode);
    viewModeContract.setMode(mode);
  };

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
            <Stack gap="md">
              <Group justify="space-between" align="center" wrap="wrap">
                <Title order={2}>Lazy Loading + Fetch-on-Visible Verification</Title>
                <ViewModeSwitcher value={viewMode} onChange={handleModeChange} />
              </Group>

              <VerificationCard viewMode={viewMode} />
            </Stack>

            {viewMode === 'infinite' ? (
              <InfiniteSectionsView sections={SECTIONS} sectionComponents={SECTION_COMPONENTS} />
            ) : (
              <TabsSectionsView
                key="tabs-view"
                sections={SECTIONS}
                sectionComponents={SECTION_COMPONENTS}
                defaultSectionId={DEFAULT_TAB_SECTION_ID}
              />
            )}
          </Stack>
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}
