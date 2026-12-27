import { useShownMonths } from './useShownMonths';

import { useShortcuts } from '@/features/shortcuts';

/** The arrows go to the month before and after, and 0 to this one. */
export function useMonthKeys() {
  const { currentMonth, goTo, step } = useShownMonths();
  useShortcuts({
    arrowleft: () => step(-1),
    arrowright: () => step(1),
    '0': () => goTo(currentMonth),
  });
}
