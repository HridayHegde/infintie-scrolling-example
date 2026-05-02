import type { ComponentType, LazyExoticComponent } from 'react';
import type { BaseSectionProps, SectionConfig, SectionType } from './api/types';

export type ViewMode = 'infinite' | 'tabs';

export type SectionComponentMap = Record<SectionType, LazyExoticComponent<ComponentType<BaseSectionProps>>>;

export interface SectionsViewProps {
  sections: SectionConfig[];
  sectionComponents: SectionComponentMap;
}
