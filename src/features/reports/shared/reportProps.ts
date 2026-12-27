import type { ReportFrame } from './ReportLayout';

/** Where a report draws itself: on a card of a dashboard, or on its own page. */
export type ReportSize = 'card' | 'page';

export type ReportViewProps<Meta> = {
  meta: Meta;
  size: ReportSize;
  /** On a card that is less than half as wide as the dashboard. */
  isNarrow?: boolean;
};

export type ReportPageProps<Meta> = {
  meta: Meta;
  /** Gets only what changes. */
  onChange: (changes: Partial<Meta>) => void;
  frame: ReportFrame;
};
