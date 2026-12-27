import { useTranslation } from 'react-i18next';

import { ReportContent } from '../shared/ReportContent';
import { useOpenPath } from '../shared/useOpenPath';

import { type FilterConditions, type TimeFrame, useNetWorth } from '@/data';
import {
  AmountSummary,
  BarList,
  Card,
  Heading,
  Stack,
  Text,
  useFormat,
} from '@/design-system';
import { formatDay } from '@/lib/dates';
import { monthStart } from '@/lib/months';
import { paths } from '@/navigation';

const ACCOUNTS_SHOWN = 6;

type NetWorthCardProps = {
  timeFrame: TimeFrame;
  /** The first month it covers. */
  start: string;
  filters: FilterConditions;
};

/** What everything is worth, and the accounts that make it up. */
export function NetWorthCard({ timeFrame, start, filters }: NetWorthCardProps) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const openPath = useOpenPath();
  const query = useNetWorth({ timeFrame, ...filters });
  const since = formatDay(monthStart(start), 'MMM d');

  const change = (amount: number) => {
    if (amount === 0) return t('The same as on {{start}}', { start: since });
    const values = {
      amount: formatAmount(Math.abs(amount), { fraction: 'hide' }),
      start: since,
    };
    return amount > 0
      ? t('Up {{amount}} since {{start}}', values)
      : t('Down {{amount}} since {{start}}', values);
  };

  return (
    <Card>
      <Stack gap={12}>
        {!query.data && (
          <Heading level={2} look="label">
            {t('Net worth')}
          </Heading>
        )}
        <ReportContent
          query={query}
          filters={filters}
          isEmpty={({ accounts }) => accounts.length === 0}
          emptyText={t('What you own and owe adds up here.')}
        >
          {({ netWorth, totalChange, accounts, points }) => {
            const balances = points.at(-1)?.balances ?? {};
            const items = accounts
              .map(({ id, name }) => {
                const value = balances[id] ?? 0;
                const hue = value < 0 ? ('amber' as const) : ('sky' as const);
                return { id, label: name, value, hue };
              })
              .filter(({ value }) => value !== 0)
              .toSorted((a, b) => b.value - a.value);
            const hidden = items.length - ACCOUNTS_SHOWN;
            return (
              <>
                <AmountSummary
                  title={t('Net worth')}
                  value={netWorth}
                  tone="negative"
                  detail={change(totalChange)}
                />
                <BarList
                  label={t('Accounts')}
                  items={items.slice(0, ACCOUNTS_SHOWN)}
                  isDense
                  onSelect={id => openPath(paths.account(id))}
                />
                {hidden > 0 && (
                  <Text as="p" size="small" tone="soft">
                    {t('and {{count}} more accounts', {
                      count: hidden,
                      defaultValue_one: 'and {{count}} more account',
                    })}
                  </Text>
                )}
              </>
            );
          }}
        </ReportContent>
      </Stack>
    </Card>
  );
}
