import type { ReportSize } from './reportProps';

import { useIsPhone } from '@/design-system';

/** A chart fills its card, and has a height of its own on the page of a report. */
export function useChartHeight(size: ReportSize) {
  const isPhone = useIsPhone();
  if (isPhone) return 'medium';
  return size === 'card' ? 'fill' : 'page';
}
