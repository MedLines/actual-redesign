import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { accountViewOf } from '../page/accountView';
import { BalanceChart } from '../page/BalanceChart';
import { useDailyBalances } from '../page/useDailyBalances';

import { AmountSummary, Card, Stack } from '@/design-system';
import { paths } from '@/navigation';

const everything = accountViewOf('all');

/** What all accounts hold together. */
export function AccountsTotal({ balance }: { balance: number }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const days = useDailyBalances(everything, { before: 24, after: 10 });
  return (
    <Card>
      <Stack gap={12}>
        <AmountSummary
          title={t('All accounts')}
          onTitlePress={() => void navigate(paths.allTransactions())}
          value={balance}
          tone="negative"
        />
        <BalanceChart days={days} height="compact" />
      </Stack>
    </Card>
  );
}
