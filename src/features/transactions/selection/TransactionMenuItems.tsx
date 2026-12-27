import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import type { ChangeableField } from './changeableFields';
import { ChangeMenuItems } from './ChangeMenuItems';
import { MoreMenuItems } from './MoreMenuItems';
import type { BulkActions } from './useBulkActions';
import { areCleared } from './whatFits';

import { type Transaction, useTransactions } from '@/data';
import { MenuDivider, MenuItem } from '@/design-system';
import { paths } from '@/navigation';

type TransactionMenuItemsProps = {
  /** The picked ones, or the one the pointer is on. */
  transactions: readonly Transaction[];
  actions: BulkActions;
  onChangeField: (field: ChangeableField) => void;
  onShowOnly: (transactions: readonly Transaction[]) => void;
};

/** What a right click on a transaction offers. */
export function TransactionMenuItems({
  transactions,
  actions,
  onChangeField,
  onShowOnly,
}: TransactionMenuItemsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data } = useTransactions();
  const otherId = transactions.length === 1 && transactions[0]?.transfer_id;
  const otherSide = data?.transactions.find(
    ({ id, subtransactions }) =>
      id === otherId || subtransactions.some(part => part.id === otherId),
  );
  return (
    <>
      <ChangeMenuItems onPick={onChangeField} />
      <MenuDivider />
      {otherSide && (
        <MenuItem
          onPress={() =>
            void navigate(paths.transaction(otherSide.account, otherSide.id))
          }
        >
          {t('Go to the other side')}
        </MenuItem>
      )}
      <MoreMenuItems
        transactions={transactions}
        actions={actions}
        onShowOnly={onShowOnly}
      />
      <MenuDivider />
      <MenuItem
        keys="L"
        onPress={() => void actions.toggleCleared(transactions)}
      >
        {areCleared(transactions) ? t('Mark uncleared') : t('Mark cleared')}
      </MenuItem>
      <MenuItem keys="D" onPress={() => void actions.remove(transactions)}>
        {t('Delete')}
      </MenuItem>
    </>
  );
}
