import { Suspense, useEffect, useState } from 'react';
import { Card, Skeleton, Stack, Tabs, Text, Title } from '@mantine/core';
import { metricsStore } from '../api/metrics-store';
import type { SectionConfig } from '../api/types';
import type { SectionsViewProps } from '../view-types';

interface TabsSectionsViewProps extends SectionsViewProps {
  defaultSectionId: string;
}

function TabPlaceholder({ title, sectionType, placeholderHeight, hasOpened }: SectionConfig & { hasOpened: boolean }): JSX.Element {
  return (
    <Card withBorder radius="md" shadow="sm" p="lg" style={{ minHeight: placeholderHeight }}>
      <Stack gap="sm">
        <Title order={4}>{title}</Title>
        <Text size="sm" c="dimmed">
          {hasOpened
            ? `${sectionType} is loading lazy chunk or section data...`
            : `${sectionType} has not loaded yet. Open this tab to mount and start its isolated API call.`}
        </Text>
        <Skeleton height={12} radius="xl" />
        <Skeleton height={12} width="86%" radius="xl" />
        <Skeleton height={12} width="92%" radius="xl" />
        <Skeleton height={12} width="67%" radius="xl" />
      </Stack>
    </Card>
  );
}

export function TabsSectionsView({ sections, sectionComponents, defaultSectionId }: TabsSectionsViewProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<string>(defaultSectionId);
  const [openedTabSectionIds, setOpenedTabSectionIds] = useState<Set<string>>(() => new Set([defaultSectionId]));

  useEffect(() => {
    setActiveTab(defaultSectionId);
    setOpenedTabSectionIds(new Set([defaultSectionId]));
  }, [defaultSectionId]);

  useEffect(() => {
    if (!defaultSectionId) {
      return;
    }

    metricsStore.markSectionVisible(defaultSectionId);
    metricsStore.addEvent(`[${defaultSectionId}] tab opened`);
    console.log(`[${defaultSectionId}] tab opened`);
  }, [defaultSectionId]);

  const handleTabChange = (nextTab: string | null): void => {
    if (!nextTab) {
      return;
    }

    setActiveTab(nextTab);
    setOpenedTabSectionIds((current) => {
      const next = new Set(current);
      next.add(nextTab);
      return next;
    });

    metricsStore.markSectionVisible(nextTab);
    metricsStore.addEvent(`[${nextTab}] tab opened`);
    console.log(`[${nextTab}] tab opened`);
  };

  return (
    <Tabs value={activeTab} onChange={handleTabChange} keepMounted>
      <Tabs.List>
        {sections.map((sectionConfig) => (
          <Tabs.Tab key={`${sectionConfig.sectionId}-tab`} value={sectionConfig.sectionId}>
            {sectionConfig.title}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      {sections.map((sectionConfig) => {
        const SectionComponent = sectionComponents[sectionConfig.sectionType];
        const hasOpened = openedTabSectionIds.has(sectionConfig.sectionId);

        return (
          <Tabs.Panel key={`${sectionConfig.sectionId}-panel`} value={sectionConfig.sectionId} pt="md">
            {hasOpened ? (
              <Suspense
                fallback={
                  <TabPlaceholder
                    sectionId={sectionConfig.sectionId}
                    sectionType={sectionConfig.sectionType}
                    title={sectionConfig.title}
                    placeholderHeight={sectionConfig.placeholderHeight}
                    hasOpened
                  />
                }
              >
                <SectionComponent sectionId={sectionConfig.sectionId} />
              </Suspense>
            ) : (
              <TabPlaceholder
                sectionId={sectionConfig.sectionId}
                sectionType={sectionConfig.sectionType}
                title={sectionConfig.title}
                placeholderHeight={sectionConfig.placeholderHeight}
                hasOpened={false}
              />
            )}
          </Tabs.Panel>
        );
      })}
    </Tabs>
  );
}
