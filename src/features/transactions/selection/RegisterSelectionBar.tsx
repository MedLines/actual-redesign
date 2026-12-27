import { useTranslation } from 'react-i18next';

import type { ChangeableField } from './changeableFields';
import { ChangeMenuItems } from './ChangeMenuItems';
import { MoreMenuItems } from './MoreMenuItems';
import type { BulkActions } from './useBulkActions';
import { areCleared } from './whatFits';

import type { Transaction } from '@/data';
import { Button, IconButton, Menu, SelectionBar } from '@/design-system';
import { sum } from '@/lib/money';

type RegisterSelectionBarProps = {
  transactions: readonly Transaction[];
  actions: BulkActions;
  onChangeField: (field: ChangeableField) => void;
  onShowOnly: (transactions: readonly Transaction[]) => void;
  onClear: () => void;
};

/** What can be done with the picked transactions, in the place of the tools. */
export function RegisterSelectionBar({
  transactions,
  actions,
  onChangeField,
  onShowOnly,
  onClear,
}: RegisterSelectionBarProps) {
  const { t } = useTranslation();
  return (
    <SelectionBar
      count={transactions.length}
      sum={sum(transactions.map(({ amount }) => amount))}
      onClear={onClear}
    >
      <Menu
        label={t('Change')}
        align="end"
        trigger={<Button endIcon="chevron-down">{t('Change')}</Button>}
      >
        <ChangeMenuItems onPick={onChangeField} />
      </Menu>
      <Button onPress={() => void actions.toggleCleared(transactions)}>
        {areCleared(transactions) ? t('Mark uncleared') : t('Mark cleared')}
      </Button>
      <Button tone="danger" onPress={() => void actions.remove(transactions)}>
        {t('Delete')}
      </Button>
      <Menu
        label={t('More')}
        align="end"
        trigger={<IconButton icon="more" label={t('More')} look="quiet" />}
      >
        <MoreMenuItems
          transactions={transactions}
          actions={actions}
          onShowOnly={onShowOnly}
        />
      </Menu>
    </SelectionBar>
  );
}
