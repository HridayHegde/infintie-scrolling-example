import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Grid, Group, Loader, Progress, Stack, Text, Title } from '@mantine/core';
import { getInsights } from '../api';
import { metricsStore } from '../api/metrics-store';
import type { BaseSectionProps, InsightsPayload } from '../api/types';

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown insights data error';
}

function impactColor(impact: 'low' | 'medium' | 'high'): string {
  if (impact === 'high') {
    return 'red';
  }

  if (impact === 'medium') {
    return 'yellow';
  }

  return 'green';
}

export default function InsightsSection({ sectionId }: BaseSectionProps): JSX.Element {
  const [data, setData] = useState<InsightsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    metricsStore.markSectionMounted(sectionId);
    console.log(`[${sectionId}] mounted`);

    const startedAt = performance.now();
    metricsStore.markFetchStarted(sectionId);
    console.log(`[${sectionId}] fetch started`);

    void getInsights(sectionId)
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
          <Text>Loading insights data for {sectionId}...</Text>
        </Group>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Alert color="red" title={`Insights ${sectionId}`}>
        {errorMessage}
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert color="yellow" title={`Insights ${sectionId}`}>
        No data available.
      </Alert>
    );
  }

  return (
    <Card withBorder shadow="sm" radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={3}>Insights Grid {sectionId}</Title>
          <Badge color="blue" variant="light">
            {data.focusArea}
          </Badge>
        </Group>

        <Grid gutter="sm">
          {data.items.map((item) => (
            <Grid.Col key={item.id} span={{ base: 12, sm: 6, lg: 4 }}>
              <Card withBorder radius="sm" p="sm" h="100%">
                <Stack gap="xs">
                  <Group justify="space-between" align="center">
                    <Text fw={600} size="sm" lineClamp={1}>
                      {item.title}
                    </Text>
                    <Badge color={impactColor(item.impact)}>{item.impact}</Badge>
                  </Group>

                  <Text size="xs" c="dimmed" lh={1.4}>
                    {item.description}
                  </Text>

                  <Text size="xs">Confidence: {item.confidencePct}%</Text>
                  <Progress value={item.confidencePct} size="sm" radius="xl" />
                </Stack>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      </Stack>
    </Card>
  );
}
