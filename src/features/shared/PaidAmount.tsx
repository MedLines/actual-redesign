import { Amount } from '@/design-system';

type PaidAmountProps = {
  /** Whole cents, below zero when money went out. */
  value: number;
  fraction?: 'auto' | 'hide';
  isApproximate?: boolean;
};

/** Money out needs no sign in a list of payments. Money in is green, with a plus. */
export function PaidAmount({
  value,
  fraction = 'hide',
  isApproximate,
}: PaidAmountProps) {
  const isIncome = value > 0;
  return (
    <Amount
      value={Math.abs(value)}
      tone={isIncome ? 'income' : 'plain'}
      sign={isIncome ? 'always' : 'auto'}
      fraction={fraction}
      isApproximate={isApproximate}
    />
  );
}
