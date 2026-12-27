import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useNearDayText } from '../shared/useNearDayText';

import { type Transaction, usePayees } from '@/data';
import { Button, Heading, Stack, Text, theme } from '@/design-system';
import { PaidAmount, TickRow } from '@/features/shared';

const SHOWN_AT_FIRST = 6;

type TransactionTicksProps = {
  title: string;
  transactions: readonly Transaction[];
  selectedIds: ReadonlySet<string>;
  onChange: (selectedIds: ReadonlySet<string>) => void;
  /** What it says when there are none. */
  children: ReactNode;
};

const dateClass = css({
  flex: 'none',
  width: theme.space[64],
});

export function TransactionTicks({
  title,
  transactions,
  selectedIds,
  onChange,
  children,
}: TransactionTicksProps) {
  const { t } = useTranslation();
  const dayText = useNearDayText();
  const { data: payees = [] } = usePayees();
  const [showsAll, setShowsAll] = useState(false);
  const nameOf = new Map(payees.map(({ id, name }) => [id, name]));
  const shown = showsAll ? transactions : transactions.slice(0, SHOWN_AT_FIRST);

  const toggle = (id: string, isSelected: boolean) => {
    const next = new Set(selectedIds);
    if (isSelected) next.add(id);
    else next.delete(id);
    onChange(next);
  };

  return (
    <Stack gap={0} as="section">
      <Heading level={3} look="label">
        {title}
      </Heading>
      {transactions.length === 0 && <Text tone="soft">{children}</Text>}
      {shown.map(({ id, date, payee, amount }) => (
        <TickRow
          key={id}
          isSelected={selectedIds.has(id)}
          onChange={isSelected => toggle(id, isSelected)}
          end={<PaidAmount value={amount} fraction="auto" />}
        >
          <span className={dateClass}>
            <Text tone="soft" wrap="none">
              {dayText(date)}
            </Text>
          </span>
          <Text wrap="truncate">{nameOf.get(payee ?? '')}</Text>
        </TickRow>
      ))}
      {shown.length < transactions.length && (
        <div>
          <Button size="small" onPress={() => setShowsAll(true)}>
            {t('Show all {{count}}', { count: transactions.length })}
          </Button>
        </div>
      )}
    </Stack>
  );
}
