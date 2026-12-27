import { useTranslation } from 'react-i18next';

import type { AccountView } from '../page/accountView';
import { BalanceChart } from '../page/BalanceChart';
import { useBalanceFacts } from '../page/useBalanceFacts';
import { useChartShown } from '../page/useChartShown';
import { useDailyBalances } from '../page/useDailyBalances';
import { LoadingLines } from '../shared/LoadingLines';

import {
  Amount,
  AmountSummary,
  Card,
  Inline,
  Stack,
  Text,
} from '@/design-system';

/** What the account holds, with the days around today. */
export function PhoneBalance({ view }: { view: AccountView }) {
  const { t } = useTranslation();
  const known = useBalanceFacts(view);
  const days = useDailyBalances(view, { before: 24, after: 10 });
  const chart = useChartShown(view);
  if (!known) {
    return (
      <Card>
        <LoadingLines />
      </Card>
    );
  }
  const parts = [
    { id: 'cleared', label: t('Cleared'), value: known.cleared },
    { id: 'uncleared', label: t('Uncleared'), value: known.uncleared },
  ];
  return (
    <Card>
      <Stack gap={12}>
        <AmountSummary
          title={t('Balance')}
          value={known.balance}
          tone="negative"
        />
        {chart.isShown && <BalanceChart days={days} height="compact" />}
        <Inline justify="between">
          {parts.map(({ id, label, value }) => (
            <Text key={id} size="small" tone="soft">
              {label} <Amount value={value} size="small" />
            </Text>
          ))}
        </Inline>
      </Stack>
    </Card>
  );
}
