import { Badge, Group, SegmentedControl } from '@mantine/core';
import { USE_REAL_API } from '../api';
import type { ViewMode } from '../view-types';

interface ViewModeSwitcherProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewModeSwitcher({ value, onChange }: ViewModeSwitcherProps): JSX.Element {
  return (
    <Group>
      <Badge color={USE_REAL_API ? 'orange' : 'teal'}>{USE_REAL_API ? 'Real API mode' : 'Mock API mode'}</Badge>
      <SegmentedControl
        value={value}
        onChange={(nextMode) => onChange(nextMode as ViewMode)}
        data={[
          { label: 'Infinite Scroll', value: 'infinite' },
          { label: 'Tabs', value: 'tabs' },
        ]}
      />
    </Group>
  );
}
