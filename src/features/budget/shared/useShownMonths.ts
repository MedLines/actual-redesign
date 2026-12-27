import {
  useBudgetMonths,
  useDates,
  useDevicePreferences,
  usePreferenceActions,
} from '@/data';
import { useIsWide } from '@/design-system';
import { addMonths, monthOf } from '@/lib/months';
import { useAddressState } from '@/navigation';

export type MonthCountValue = 1 | 2 | 3;

function toMonthCount(count: number): MonthCountValue {
  if (count >= 3) return 3;
  return count === 2 ? 2 : 1;
}

/** The chosen month with the ones beside it. In a row of three it is the middle one. */
function monthsBeside(
  month: string,
  count: MonthCountValue,
  budgetMonths: readonly string[],
): string[] {
  const wanted = budgetMonths.indexOf(month) - (count === 3 ? 1 : 0);
  const start = Math.max(0, Math.min(wanted, budgetMonths.length - count));
  return budgetMonths.slice(start, start + count);
}

/** Which months the page shows. The chosen one is in the address. */
export function useShownMonths() {
  const { today } = useDates();
  const { data: budgetMonths = [], error } = useBudgetMonths();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const [address, setAddress] = useAddressState('month');

  const currentMonth = monthOf(today);
  const month =
    address !== null && budgetMonths.includes(address) ? address : currentMonth;
  const most: MonthCountValue = useIsWide() ? 3 : 2;
  const count = toMonthCount(Math.min(most, preferences?.maxMonths ?? 1));
  const goTo = (next: string) => {
    if (budgetMonths.includes(next)) setAddress(next, { isStep: true });
  };

  return {
    /** How many months fit beside each other. */
    most,
    budgetMonths,
    currentMonth,
    month,
    count,
    months: monthsBeside(month, count, budgetMonths),
    error,
    goTo,
    step: (by: number) => goTo(addMonths(month, by)),
    setCount: (maxMonths: MonthCountValue) =>
      void setDevicePreferences({ maxMonths }),
  };
}
