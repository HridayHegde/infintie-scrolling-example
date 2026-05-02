# Lazy Stress Test Architecture Spec

## Goal
Create a reusable page architecture that supports two modes over the same section catalog:
1. Infinite scroll mode (mount on viewport visibility)
2. Tabs mode (mount only when tab is opened)

The same metrics system must work in both modes and must reflect real mount/fetch lifecycle events.

## Core Rules
- Each section instance owns its own fetch logic.
- No page-level combined data fetch for sections.
- No hidden section fetch before visibility/tab-open.
- Lazy section module loading must be per section type.
- Once mounted, sections stay mounted in the active mode to avoid refetch on revisit.

## Ownership Map
- `root-app.tsx`: orchestration owner.
- `view-mode-switcher.tsx`: mode switching UI owner.
- `verification-card.tsx`: verification guidance owner.
- `infinite-sections-view.tsx`: infinite mode rendering owner.
- `tabs-sections-view.tsx`: tab mode rendering owner.
- `lazy-section.tsx`: viewport-based mount gate owner.
- `use-visible-mount.ts`: IntersectionObserver behavior owner.
- `metrics-store.ts`: runtime metrics/events owner.
- `section-registry.ts`: section catalog + lazy module registry owner.
- `state/view-mode-contract.ts`: stable mode persistence contract owner.
- `sections/*.tsx`: per-section mount/fetch/render owner.

## Module Contracts

### 1) `section-registry.ts`
Exports:
- `SECTIONS: SectionConfig[]`
- `SECTION_COMPONENTS: SectionComponentMap`

Responsibilities:
- Define section order, ids, titles, and placeholder heights.
- Define lazy module imports (`React.lazy`) per section type.
- Register lazy module-loaded events into metrics store.

Customization point:
- To reuse elsewhere, replace `SECTIONS` content and map new section types to lazy modules.

### 2) `view-mode-switcher.tsx`
Props:
- `value: ViewMode`
- `onChange: (mode: ViewMode) => void`

Responsibilities:
- Render mode toggle UI only.
- Emit mode changes to parent.
- No fetch, no metrics, no section rendering.

### 3) `infinite-sections-view.tsx`
Props:
- `sections: SectionConfig[]`
- `sectionComponents: SectionComponentMap`

Responsibilities:
- Render long vertical list.
- Wrap each section with `lazy-section.tsx`.
- Keep view-specific logic isolated from `root-app.tsx`.

### 4) `tabs-sections-view.tsx`
Props:
- `sections: SectionConfig[]`
- `sectionComponents: SectionComponentMap`
- `defaultSectionId: string`

Responsibilities:
- Own active tab state and first-open memory (`openedTabSectionIds`).
- Render section component only after first tab open.
- Mark tab-opened section as visible in metrics store.
- Keep `Tabs keepMounted` so opened sections remain mounted.

### 5) `lazy-section.tsx`
Props:
- `sectionId`
- `title`
- `sectionType`
- `placeholderHeight`
- `children`

Responsibilities:
- Use `use-visible-mount.ts` with `rootMargin: "300px 0px"`.
- Show skeleton before first visibility.
- Render `Suspense` child after visibility.
- Emit visibility metrics event.

### 6) `state/view-mode-contract.ts`
Responsibilities:
- Provide a single stable contract for view mode state (`infinite` or `tabs`).
- Read/write view mode to URL today (`?mode=infinite|tabs`).
- Expose `subscribe` for browser back/forward support.
- Keep future localStorage/API mode persistence changes isolated to this file.

Extension point:
- Add new adapters (`localStorage`, `api`) inside `view-mode-contract.ts` setup.
- `root-app.tsx` should not change when persistence backend changes.

### 7) `sections/*.tsx`
Props:
- `sectionId`

Responsibilities:
- On mount: mark mounted metric + debug log.
- Start own API call: mark fetch started + debug log.
- Complete own API call: mark fetch completed + duration + debug log.
- Store data in local component state only.

### 8) `metrics-store.ts`
Responsibilities:
- Track per-section visibility/mounted/fetch lifecycle state.
- Track counters and timing metrics.
- Track lazy module load events.
- Provide subscribe/snapshot hooks for `MetricsPanel`.

## Reuse Recipe (Tomorrow)
1. Keep `root-app.tsx`, view components, `lazy-section.tsx`, `use-visible-mount.ts`, `metrics-store.ts`, and `state/view-mode-contract.ts`.
2. Replace `section-registry.ts` with your new component catalog and order.
3. Add new `sectionType` values in `api/types.ts`.
4. Add new lazy module mappings in `SECTION_COMPONENTS`.
5. Ensure each new section component keeps local fetch ownership.
6. Keep `MetricsPanel` unchanged; it reads generic section lifecycle state.

## Acceptance Checklist
- Hidden sections do not mount or fetch.
- Lazy chunks are requested only when section becomes render-eligible.
- Section fetches are isolated and start after section mount.
- Switching to tabs mode does not eager-mount all tab panels.
- Metrics panel reflects real lifecycle transitions in both modes.
