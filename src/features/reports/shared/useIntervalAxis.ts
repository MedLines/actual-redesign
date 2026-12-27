import { thinOut } from './thinOut';
import { useIntervalName } from './useIntervalName';

import type { ReportInterval } from '@/data';
import { useIsPhone } from '@/design-system';

/** The most labels that fit below a chart. */
const MOST_LABELS = 12;
const MOST_LABELS_WHEN_NARROW = 6;
/** Names of more months than this touch each other on a phone. */
const MONTHS_WITH_NAMES = 6;

export type IntervalLabel = { label: string; axisLabel?: string };

/** The names of the intervals of a chart, with as many on its axis as fit. */
export function useIntervalAxis(isNarrow = false) {
  const intervalName = useIntervalName();
  const isPhone = useIsPhone();
  const isTight = isNarrow || isPhone;
  return (
    starts: readonly string[],
    interval: ReportInterval,
  ): IntervalLabel[] => {
    const names = starts.map(start => intervalName(start, interval));
    const isLetters =
      isTight && interval === 'Monthly' && names.length > MONTHS_WITH_NAMES;
    const axisLabels = thinOut(
      names.map(({ axisLabel }) =>
        isLetters ? axisLabel.slice(0, 1) : axisLabel,
      ),
      isTight && !isLetters ? MOST_LABELS_WHEN_NARROW : MOST_LABELS,
    );
    return names.map(({ label }, index) => ({
      label,
      axisLabel: axisLabels[index],
    }));
  };
}
