import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Amount, TableRow, Text, theme, useIsPhone } from '@/design-system';
import { useDayText } from '@/features/shared';

type LineRowProps = {
  /** A `Checkbox`, for what can be left out. */
  check?: ReactNode;
  date?: string;
  picture: ReactNode;
  name: string;
  /** One quiet line under the name. */
  detail: string | null;
  /** Whole cents. */
  amount: number | null;
  /** The choice about it, or why there is none. */
  control: ReactNode;
  isDimmed?: boolean;
};

const nameClass = css({ display: 'grid', minWidth: 0 });
const phoneClass = css({
  display: 'grid',
  gridTemplateColumns: '20px 26px minmax(0, 1fr) auto',
  columnGap: theme.space[12],
  alignItems: 'center',
  padding: `${theme.space[8]} ${theme.space[16]}`,
});
const endClass = css({ display: 'grid', justifyItems: 'end' });
// High enough for a finger, without making the row higher.
const controlClass = css({
  minWidth: 0,
  maxWidth: '148px',
  marginBlock: `-${theme.space[12]}`,
});

/** One line of the file. On a phone its choice goes under the amount. */
export function LineRow({
  check,
  date,
  picture,
  name,
  detail,
  amount,
  control,
  isDimmed = false,
}: LineRowProps) {
  const isPhone = useIsPhone();
  const dayText = useDayText();
  const words = (
    <div className={nameClass}>
      <Text wrap="truncate" tone={isPhone && isDimmed ? 'dim' : undefined}>
        {name}
      </Text>
      {detail && (
        <Text size="small" tone="dim" wrap={isPhone ? 'normal' : 'truncate'}>
          {detail}
        </Text>
      )}
    </div>
  );
  const money = amount !== null && (
    <Amount value={amount} tone="income" weight="medium" sign="always" />
  );
  if (isPhone) {
    return (
      <div className={phoneClass}>
        <span>{check}</span>
        {picture}
        {words}
        <div className={endClass}>
          {money}
          {control && <div className={controlClass}>{control}</div>}
        </div>
      </div>
    );
  }
  return (
    <TableRow
      isDimmed={isDimmed}
      cells={{
        check,
        date: date && <Text tone="dim">{dayText(date)}</Text>,
        picture,
        name: words,
        control,
        amount: money,
      }}
    />
  );
}
