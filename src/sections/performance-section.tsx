import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Divider, Group, Loader, Progress, Stack, Text, Title } from '@mantine/core';
import { getPerformance } from '../api';
import { metricsStore } from '../api/metrics-store';
import type { BaseSectionProps, PerformancePayload } from '../api/types';

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown performance data error';
}

export default function PerformanceSection({ sectionId }: BaseSectionProps): JSX.Element {
  const [data, setData] = useState<PerformancePayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    metricsStore.markSectionMounted(sectionId);
    console.log(`[${sectionId}] mounted`);

    const startedAt = performance.now();
    metricsStore.markFetchStarted(sectionId);
    console.log(`[${sectionId}] fetch started`);

    void getPerformance(sectionId)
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
          <Text>Loading performance data for {sectionId}...</Text>
        </Group>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Alert color="red" title={`Performance ${sectionId}`}>
        {errorMessage}
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert color="yellow" title={`Performance ${sectionId}`}>
        No data available.
      </Alert>
    );
  }

  return (
    <Card withBorder shadow="sm" radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={3}>Performance Matrix {sectionId}</Title>
          <Badge color="teal" variant="light">
            {data.timeframe}
          </Badge>
        </Group>

        <Text size="sm" c="dimmed">
          Each row below is generated per-section and rendered as heavy chart-like UI blocks.
        </Text>

        <Divider />

        <Stack gap="xs">
          {data.rows.map((row) => (
            <Card key={row.id} withBorder radius="sm" p="sm">
              <Stack gap={6}>
                <Group justify="space-between">
                  <Text fw={600} size="sm">
                    {row.label}
                  </Text>
                  <Group gap="xs">
                    <Badge color={row.trend >= 0 ? 'green' : 'red'}>{row.trend}% trend</Badge>
                    <Badge color="blue" variant="outline">
                      current {row.current}
                    </Badge>
                    <Badge color="gray" variant="outline">
                      target {row.target}
                    </Badge>
                  </Group>
                </Group>

                <Progress value={row.utilizationPct} size="md" radius="xl" color={row.utilizationPct > 95 ? 'red' : 'cyan'} />
              </Stack>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
