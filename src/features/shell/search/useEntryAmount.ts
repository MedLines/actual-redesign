import { useHiddenAmounts } from '../sidebar/useHiddenAmounts';

import { useMoney } from '@/data';

/** An amount for the end of a line, or nothing while amounts are hidden. */
export function useEntryAmount(): (amount: number) => string | undefined {
  const { format } = useMoney();
  const { areHidden } = useHiddenAmounts();
  return amount => (areHidden ? undefined : format(amount));
}
