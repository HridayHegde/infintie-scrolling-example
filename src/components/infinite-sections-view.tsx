import { Stack } from '@mantine/core';
import { LazySection } from './lazy-section';
import type { SectionsViewProps } from '../view-types';

export function InfiniteSectionsView({ sections, sectionComponents }: SectionsViewProps): JSX.Element {
  return (
    <Stack gap="xl">
      {sections.map((sectionConfig) => {
        const SectionComponent = sectionComponents[sectionConfig.sectionType];

        return (
          <LazySection
            key={sectionConfig.sectionId}
            sectionId={sectionConfig.sectionId}
            sectionType={sectionConfig.sectionType}
            title={sectionConfig.title}
            placeholderHeight={sectionConfig.placeholderHeight}
          >
            <SectionComponent sectionId={sectionConfig.sectionId} />
          </LazySection>
        );
      })}
    </Stack>
  );
}
