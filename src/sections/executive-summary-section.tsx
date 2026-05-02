import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { getExecutiveSummary } from '../api';
import { metricsStore } from '../api/metrics-store';
import type { BaseSectionProps, ExecutiveSummaryPayload } from '../api/types';

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown executive summary error';
}

export default function ExecutiveSummarySection({ sectionId }: BaseSectionProps): JSX.Element {
  const [data, setData] = useState<ExecutiveSummaryPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    metricsStore.markSectionMounted(sectionId);
    console.log(`[${sectionId}] mounted`);

    const startedAt = performance.now();
    metricsStore.markFetchStarted(sectionId);
    console.log(`[${sectionId}] fetch started`);

    void getExecutiveSummary(sectionId)
      .then((payload) => {
        if (!active) {
          return;
        }

        const duration = performance.now() - startedAt;
        setData(payload);
        setIsLoading(false);
        metricsStore.markFetchCompleted(sectionId, duration);
        console.log(`[${sectionId}] fetch completed in ${Math.round(duration)}ms`);
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }

        const duration = performance.now() - startedAt;
        const message = toErrorMessage(error);
        setErrorMessage(message);
        setIsLoading(false);
        metricsStore.markFetchCompleted(sectionId, duration, message);
        console.log(`[${sectionId}] fetch failed in ${Math.round(duration)}ms`);
      });

    return () => {
      active = false;
    };
  }, [sectionId]);

  if (isLoading) {
    return (
      <Card withBorder shadow="sm" radius="md" p="lg">
        <Group>
          <Loader size="sm" />
          <Text>Loading executive summary data for {sectionId}...</Text>
        </Group>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Alert color="red" title={`Executive Summary ${sectionId}`}>
        {errorMessage}
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert color="yellow" title={`Executive Summary ${sectionId}`}>
        No data available.
      </Alert>
    );
  }

  return (
    <Card withBorder shadow="sm" radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={3}>{data.heading}</Title>
          <Badge color="blue" variant="light">
            {sectionId}
          </Badge>
        </Group>

        <Group gap="xs">
          {data.highlights.map((highlight, index) => (
            <Badge key={`${sectionId}-highlight-${index + 1}`} color="indigo" variant="outline">
              {highlight}
            </Badge>
          ))}
        </Group>

        <Stack gap="sm">
          {data.paragraphs.map((paragraph, index) => (
            <Text key={`${sectionId}-paragraph-${index + 1}`} size="sm" lh={1.55}>
              {paragraph}
            </Text>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
