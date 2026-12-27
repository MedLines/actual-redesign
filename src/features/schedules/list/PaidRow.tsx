import { useTranslation } from 'react-i18next';

import { ScheduleName } from '../shared/ScheduleName';
import { SchedulePicture } from '../shared/SchedulePicture';
import { useNearDayText } from '../shared/useNearDayText';

import type { PaidPayment } from './usePaidPayments';

import { useRunningBalances } from '@/data';
import {
  Amount,
  CategoryBar,
  PlainButton,
  TableRow,
  Text,
} from '@/design-system';
import { PaidAmount } from '@/features/shared';
import { paths } from '@/navigation';

type PaidRowProps = {
  payment: PaidPayment;
  /** The balance that fills a whole bar. */
  fullBalance: number;
};

export function PaidRow({ payment, fullBalance }: PaidRowProps) {
  const { t } = useTranslation();
  const dayText = useNearDayText();
  const { id, row, account, date, amount } = payment;
  const { data: balances } = useRunningBalances(account);
  const balance = balances?.get(id);
  return (
    <TableRow
      cells={{
        picture: <SchedulePicture payment={payment} />,
        name: (
          <PlainButton href={paths.transaction(account, id)}>
            <ScheduleName name={row.name} payeeName={row.payeeName} />
          </PlainButton>
        ),
        date: <Text tone="mid">{dayText(date)}</Text>,
        repeats: <Text tone="mid">{t('Paid')}</Text>,
        amount: <PaidAmount value={amount} />,
        bar: balance !== undefined && (
          <CategoryBar hue="sky" share={Math.min(1, balance / fullBalance)} />
        ),
        left: balance !== undefined && (
          <Amount value={balance} fraction="hide" tone="negative" />
        ),
      }}
    />
  );
}
