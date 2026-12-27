import { useTranslation } from 'react-i18next';

import { type TransactionList, usePayees } from '@/data';
import { Button, Notice } from '@/design-system';
import { useDialog } from '@/navigation';

type UncategorizedNoticeProps = {
  month: string;
  list: TransactionList;
};

/** Money that counts nowhere until it has a category. */
export function UncategorizedNotice({ month, list }: UncategorizedNoticeProps) {
  const { t } = useTranslation();
  const { data: payees = [] } = usePayees();
  const { open } = useDialog('categorize');
  const { transactions, total } = list;
  const payee =
    transactions.length === 1
      ? payees.find(({ id }) => id === transactions[0]?.payee)
      : undefined;
  return (
    <Notice
      amount={total}
      action={
        <Button size="small" onPress={() => open(month)}>
          {t('Choose')}
        </Button>
      }
    >
      {payee?.name ??
        t('{{count}} to categorize', { count: transactions.length })}
    </Notice>
  );
}
