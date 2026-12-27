import { useTranslation } from 'react-i18next';

import { TransactionMenuItems } from '../selection/TransactionMenuItems';
import { useBulkActions } from '../selection/useBulkActions';
import { useChangeDialog } from '../selection/useChangeDialog';
import type { Selection } from '../selection/useSelection';
import { useReconciledQuestion } from '../shared/useReconciledQuestion';

import { Button, FloatingBar, Menu } from '@/design-system';
import { sum } from '@/lib/money';

type PickedBarProps = {
  selection: Selection;
  onShowOnly: (ids: readonly string[]) => void;
  onDone: () => void;
};

/** What can be done with the transactions that were picked by holding one. */
export function PickedBar({ selection, onShowOnly, onDone }: PickedBarProps) {
  const { t } = useTranslation();
  const { transactions } = selection;
  const [question, mayChange] = useReconciledQuestion();
  const actions = useBulkActions({ mayChange, onDone });
  const [changeDialog, changeField] = useChangeDialog();
  return (
    <>
      <FloatingBar
        label={t('{{count}} selected', { count: transactions.length })}
        value={sum(transactions.map(({ amount }) => amount))}
      >
        <Menu
          label={t('Change')}
          align="end"
          trigger={
            <Button variant="light" isDisabled={transactions.length === 0}>
              {t('Change')}
            </Button>
          }
        >
          <TransactionMenuItems
            transactions={transactions}
            actions={actions}
            onChangeField={field => changeField(field, transactions)}
            onShowOnly={rows => {
              onShowOnly(rows.map(({ id }) => id));
              onDone();
            }}
          />
        </Menu>
        <Button variant="onPopover" onPress={onDone}>
          {t('Done')}
        </Button>
      </FloatingBar>
      {changeDialog}
      {question}
    </>
  );
}
