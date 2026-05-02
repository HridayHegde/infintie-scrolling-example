import { ReactNode, Suspense, useEffect } from 'react';
import { Card, Skeleton, Stack, Text, Title } from '@mantine/core';
import { useVisibleMount } from '../hooks/use-visible-mount';
import type { SectionType } from '../api/types';
import { metricsStore } from '../api/metrics-store';

interface LazySectionProps {
  sectionId: string;
  title: string;
  sectionType: SectionType;
  placeholderHeight: number;
  children: ReactNode;
}

function LazyPlaceholder({ title, sectionType, placeholderHeight }: Omit<LazySectionProps, 'sectionId' | 'children'>): JSX.Element {
  return (
    <Card withBorder radius="md" shadow="sm" p="lg" style={{ minHeight: placeholderHeight }}>
      <Stack gap="sm">
        <Title order={4}>{title}</Title>
        <Text size="sm" c="dimmed">
          {sectionType} module/data pending visibility or lazy chunk load.
        </Text>
        <Skeleton height={12} radius="xl" />
        <Skeleton height={12} width="86%" radius="xl" />
        <Skeleton height={12} width="92%" radius="xl" />
        <Skeleton height={12} width="67%" radius="xl" />
      </Stack>
    </Card>
  );
}

export function LazySection({ sectionId, title, sectionType, placeholderHeight, children }: LazySectionProps): JSX.Element {
  const { ref, shouldRender } = useVisibleMount<HTMLDivElement>({ rootMargin: '300px 0px', threshold: 0 });

  useEffect(() => {
    if (!shouldRender) {
      return;
    }

    console.log(`[${sectionId}] observer visible`);
    metricsStore.markSectionVisible(sectionId);
  }, [sectionId, shouldRender]);

  return (
    <div ref={ref}>
      {!shouldRender ? (
        <LazyPlaceholder title={title} sectionType={sectionType} placeholderHeight={placeholderHeight} />
      ) : (
        <Suspense
          fallback={<LazyPlaceholder title={title} sectionType={sectionType} placeholderHeight={placeholderHeight} />}
        >
          {children}
        </Suspense>
      )}
    </div>
  );
}
