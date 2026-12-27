import { useCallback } from 'react';

import { useFormat } from '@/design-system';

/** Whole units, then `$575k` and `$18.9M` once a number is too long for a chart. */
export function useShortAmount(): (
  amount: number,
  options?: { sign?: 'auto' | 'always' },
) => string {
  const { formatAmount } = useFormat();
  return useCallback(
    (amount, { sign = 'auto' } = {}) => {
      const units = Math.abs(amount) / 100;
      const format = (cents: number, isWhole = true) =>
        formatAmount(cents, { sign, fraction: isWhole ? 'hide' : 'show' });
      const withLetter = (text: string, letter: string) =>
        text.replace(/\d(?!.*\d)/, `$&${letter}`);

      if (units < 99_950) return format(amount);
      if (units < 999_500) return withLetter(format(amount / 1000), 'k');
      const millions = Math.round(amount / 100_000_00) * 10;
      const isWhole = millions % 100 === 0 || Math.abs(millions) >= 10_000;
      const text = format(millions, isWhole);
      return withLetter(isWhole ? text : text.replace(/0(?!.*\d)/, ''), 'M');
    },
    [formatAmount],
  );
}
