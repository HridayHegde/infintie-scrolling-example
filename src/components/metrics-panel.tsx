import {
  Badge,
  Divider,
  Group,
  Paper,
  Progress,
  ScrollArea,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { deriveMetrics, useMetricsState } from '../api/metrics-store';

function asElapsed(value: number | null, start: number): string {
  if (value === null) {
    return '--';
  }
  return `${Math.round(value - start)} ms`;
}

function boolBadge(value: boolean): JSX.Element {
  return <Badge color={value ? 'teal' : 'gray'}>{value ? 'yes' : 'no'}</Badge>;
}

export function MetricsPanel(): JSX.Element {
  const metricsState = useMetricsState();
  const derived = deriveMetrics(metricsState);
  const isSmallScreen = useMediaQuery('(max-width: 1024px)');

  const sortedSections = Object.values(metricsState.sections).sort((left, right) => left.sectionId.localeCompare(right.sectionId));
  const nthMountLabel = `${metricsState.timing.nthMountTarget}th section mount`;

  const mountedPct = metricsState.totalSections
    ? Math.round((derived.sectionsMounted / metricsState.totalSections) * 100)
    : 0;

  return (
    <Paper
      withBorder
      shadow="lg"
      p="md"
      style={{
        position: 'fixed',
        zIndex: 300,
        right: isSmallScreen ? 8 : 12,
        left: isSmallScreen ? 8 : 'auto',
        top: isSmallScreen ? 'auto' : 12,
        bottom: isSmallScreen ? 8 : 12,
        width: isSmallScreen ? 'auto' : 430,
        height: isSmallScreen ? '45vh' : '96vh',
        overflow: 'hidden',
      }}
    >
      <Stack gap="sm" h="100%">
        <Group justify="space-between" align="center">
          <Title order={4}>Live Metrics</Title>
          <Badge color="blue">Stress Test</Badge>
        </Group>

        <Text size="xs" c="dimmed">
          UI metrics are indicative only. Use Network and Performance tooling to prove real lazy loading behavior.
        </Text>

        <Divider />

        <ScrollArea h="calc(100% - 60px)">
          <Stack gap="sm">
            <Group justify="space-between">
              <Text size="sm">Total sections</Text>
              <Badge>{metricsState.totalSections}</Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Sections seen by observer</Text>
              <Badge color="indigo">{derived.sectionsSeen}</Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Sections mounted</Text>
              <Badge color="teal">{derived.sectionsMounted}</Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Sections not mounted</Text>
              <Badge color="gray">{derived.sectionsNotMounted}</Badge>
            </Group>
            <Progress value={mountedPct} size="lg" radius="xl" />
            <Group justify="space-between">
              <Text size="sm">API calls started</Text>
              <Badge color="orange">{metricsState.apiCallsStarted}</Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm">API calls completed</Text>
              <Badge color="green">{metricsState.apiCallsCompleted}</Badge>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Lazy modules loaded</Text>
              <Badge color="violet">{metricsState.lazyModulesLoaded}</Badge>
            </Group>
            <Text size="xs" c="dimmed">
              Loaded modules: {Object.keys(metricsState.lazyModuleRegistry).join(', ') || '--'}
            </Text>

            <Divider label="Timing" labelPosition="center" />
            <Group justify="space-between">
              <Text size="sm">Time to initial render</Text>
              <Text size="sm" fw={600}>
                {asElapsed(metricsState.timing.initialRenderAt, metricsState.timing.appStartAt)}
              </Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Time to first section mount</Text>
              <Text size="sm" fw={600}>
                {asElapsed(metricsState.timing.firstMountAt, metricsState.timing.appStartAt)}
              </Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Time to first API call</Text>
              <Text size="sm" fw={600}>
                {asElapsed(metricsState.timing.firstApiCallAt, metricsState.timing.appStartAt)}
              </Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Time to {nthMountLabel}</Text>
              <Text size="sm" fw={600}>
                {asElapsed(metricsState.timing.nthMountAt, metricsState.timing.appStartAt)}
              </Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Average API duration</Text>
              <Text size="sm" fw={600}>
                {derived.averageApiDurationMs} ms
              </Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Sections never fetched</Text>
              <Text size="sm" fw={600}>
                {derived.sectionsNeverFetched}
              </Text>
            </Group>

            <Divider label="Section Status" labelPosition="center" />
            <ScrollArea h={280} type="hover">
              <Table withTableBorder withColumnBorders striped stickyHeader stickyHeaderOffset={0}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ID</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Visible</Table.Th>
                    <Table.Th>Mounted</Table.Th>
                    <Table.Th>Fetch Start</Table.Th>
                    <Table.Th>Fetch Done</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {sortedSections.map((section) => (
                    <Table.Tr key={section.sectionId}>
                      <Table.Td>{section.sectionId}</Table.Td>
                      <Table.Td>{section.sectionType}</Table.Td>
                      <Table.Td>{boolBadge(section.visible)}</Table.Td>
                      <Table.Td>{boolBadge(section.mounted)}</Table.Td>
                      <Table.Td>{boolBadge(section.fetchStarted)}</Table.Td>
                      <Table.Td>{boolBadge(section.fetchCompleted)}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>

            <Divider label="Event Log" labelPosition="center" />
            <ScrollArea h={220} type="hover">
              <Stack gap={4}>
                {[...metricsState.events].reverse().map((eventItem) => (
                  <Paper withBorder p="xs" key={eventItem.id}>
                    <Text size="xs" c="dimmed">
                      {new Date(eventItem.timestamp).toLocaleTimeString()}
                    </Text>
                    <Text size="sm">{eventItem.label}</Text>
                  </Paper>
                ))}
              </Stack>
            </ScrollArea>
          </Stack>
        </ScrollArea>
      </Stack>
    </Paper>
  );
}
