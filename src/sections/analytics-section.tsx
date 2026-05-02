import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Grid, Group, Loader, Progress, Stack, Text, Title } from '@mantine/core';
import { getAnalytics } from '../api';
import { metricsStore } from '../api/metrics-store';
import type { AnalyticsPayload, BaseSectionProps } from '../api/types';

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown analytics data error';
}

function statusColor(status: 'stable' | 'watch' | 'critical'): string {
  if (status === 'critical') {
    return 'red';
  }

  if (status === 'watch') {
    return 'yellow';
  }

  return 'green';
}

export default function AnalyticsSection({ sectionId }: BaseSectionProps): JSX.Element {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    metricsStore.markSectionMounted(sectionId);
    console.log(`[${sectionId}] mounted`);

    const startedAt = performance.now();
    metricsStore.markFetchStarted(sectionId);
    console.log(`[${sectionId}] fetch started`);

    void getAnalytics(sectionId)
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
          <Text>Loading analytics data for {sectionId}...</Text>
        </Group>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Alert color="red" title={`Analytics ${sectionId}`}>
        {errorMessage}
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert color="yellow" title={`Analytics ${sectionId}`}>
        No data available.
      </Alert>
    );
  }

  return (
    <Card withBorder shadow="sm" radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={3}>Analytics Deep Dive {sectionId}</Title>
          <Badge color="grape" variant="light">
            {data.segment}
          </Badge>
        </Group>

        <Grid gutter="sm">
          {data.cards.map((card) => (
            <Grid.Col key={card.id} span={{ base: 12, sm: 6, xl: 4 }}>
              <Card withBorder radius="sm" p="sm" h="100%">
                <Stack gap={6}>
                  <Group justify="space-between" align="center">
                    <Text fw={600} size="sm">
                      {card.metric}
                    </Text>
                    <Badge color={statusColor(card.status)}>{card.status}</Badge>
                  </Group>

                  <Group gap="xs">
                    <Badge color="blue" variant="outline">
                      score {card.score}
                    </Badge>
                    <Badge color={card.deltaPct >= 0 ? 'green' : 'red'}>{card.deltaPct}%</Badge>
                  </Group>

                  <Progress value={card.progressPct} size="md" radius="xl" color={statusColor(card.status)} />
                </Stack>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      </Stack>
    </Card>
  );
}
