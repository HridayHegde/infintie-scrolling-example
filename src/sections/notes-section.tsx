import { useEffect, useState } from 'react';
import { Alert, Badge, Card, Divider, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { getNotes } from '../api';
import { metricsStore } from '../api/metrics-store';
import type { BaseSectionProps, NotesPayload } from '../api/types';

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown notes data error';
}

export default function NotesSection({ sectionId }: BaseSectionProps): JSX.Element {
  const [data, setData] = useState<NotesPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    metricsStore.markSectionMounted(sectionId);
    console.log(`[${sectionId}] mounted`);

    const startedAt = performance.now();
    metricsStore.markFetchStarted(sectionId);
    console.log(`[${sectionId}] fetch started`);

    void getNotes(sectionId)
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
          <Text>Loading notes data for {sectionId}...</Text>
        </Group>
      </Card>
    );
  }

  if (errorMessage) {
    return (
      <Alert color="red" title={`Notes ${sectionId}`}>
        {errorMessage}
      </Alert>
    );
  }

  if (!data) {
    return (
      <Alert color="yellow" title={`Notes ${sectionId}`}>
        No data available.
      </Alert>
    );
  }

  return (
    <Card withBorder shadow="sm" radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={3}>Operational Notes {sectionId}</Title>
          <Badge color="gray" variant="light">
            {data.author}
          </Badge>
        </Group>

        <Stack gap={6}>
          <Text fw={600} size="sm">
            Checklist
          </Text>
          {data.checklist.map((step, index) => (
            <Text key={`${sectionId}-check-${index + 1}`} size="sm" c="dimmed">
              {index + 1}. {step}
            </Text>
          ))}
        </Stack>

        <Divider />

        <Stack gap="sm">
          {data.entries.map((entry) => (
            <Card key={entry.id} withBorder radius="sm" p="sm">
              <Stack gap={6}>
                <Title order={5}>{entry.title}</Title>
                <Text size="sm" lh={1.5}>
                  {entry.body}
                </Text>
                <Group gap="xs">
                  {entry.tags.map((tag) => (
                    <Badge key={`${entry.id}-${tag}`} variant="outline" color="dark">
                      {tag}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
