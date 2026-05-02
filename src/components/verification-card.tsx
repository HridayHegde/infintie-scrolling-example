import { Alert, Card, Divider, Stack, Text } from '@mantine/core';
import type { ViewMode } from '../view-types';

interface VerificationCardProps {
  viewMode: ViewMode;
}

export function VerificationCard({ viewMode }: VerificationCardProps): JSX.Element {
  const modeSentence =
    viewMode === 'infinite'
      ? 'In infinite mode, lazy chunks should appear as you scroll.'
      : 'In tab mode, lazy chunks should appear only when a tab is opened.';

  return (
    <Card withBorder shadow="md" radius="md" p="lg">
      <Stack gap="md">
        <Alert color="blue" title="Verification card">
          This page intentionally avoids page-level section data fetching and uses section-level mounts/fetches only.
        </Alert>

        <Text size="sm">1. If a section is not mounted and API has not started, fetch-on-visible behavior is working.</Text>
        <Text size="sm">2. {modeSentence}</Text>
        <Text size="sm">3. If all chunks load at startup, something in setup or build pipeline is defeating lazy loading.</Text>
        <Text size="sm">4. In micro frontend setups, remote bootstrap code may still load earlier depending on host behavior.</Text>

        <Divider />

        {/* UI-only metrics are not absolute proof; browser devtools remain the source of truth for chunk/data timing. */}
        <Text size="sm" c="dimmed">
          Use the browser Network tab to inspect chunk requests, the Performance tab for scripting/paint, and the live panel for
          observer/mount/fetch state transitions.
        </Text>
      </Stack>
    </Card>
  );
}
