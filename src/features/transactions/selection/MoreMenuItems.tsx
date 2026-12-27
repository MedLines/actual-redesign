import { useTranslation } from 'react-i18next';

import type { BulkActions } from './useBulkActions';
import {
  areLinked,
  canBecomeSplit,
  canUnsplit,
  mergePair,
  transferPair,
} from './whatFits';

import type { Transaction } from '@/data';
import { MenuDivider, MenuItem } from '@/design-system';

type MoreMenuItemsProps = {
  transactions: readonly Transaction[];
  actions: BulkActions;
  onShowOnly: (transactions: readonly Transaction[]) => void;
};

/** What picked transactions can become, and what they can start. */
export function MoreMenuItems({
  transactions,
  actions,
  onShowOnly,
}: MoreMenuItemsProps) {
  const { t } = useTranslation();
  const canTransfer = transferPair(transactions) !== null;
  const canMerge = mergePair(transactions) !== null;
  const canSplit = canBecomeSplit(transactions);
  const canTakeApart = canUnsplit(transactions);
  const isLinked = areLinked(transactions);
  return (
    <>
      {canTransfer && (
        <MenuItem
          keys="R"
          onPress={() => void actions.makeTransfer(transactions)}
        >
          {t('Make transfer')}
        </MenuItem>
      )}
      {canMerge && (
        <MenuItem keys="G" onPress={() => void actions.merge(transactions)}>
          {t('Merge into one')}
        </MenuItem>
      )}
      {canSplit && (
        <MenuItem onPress={() => void actions.makeSplit(transactions)}>
          {t('Make one split')}
        </MenuItem>
      )}
      {canTakeApart && (
        <MenuItem onPress={() => void actions.unsplit(transactions)}>
          {t('Unsplit')}
        </MenuItem>
      )}
      {(canTransfer || canMerge || canSplit || canTakeApart) && <MenuDivider />}
      <MenuItem keys="F" onPress={() => onShowOnly(transactions)}>
        {t('Show only these')}
      </MenuItem>
      <MenuItem keys="U" onPress={() => void actions.duplicate(transactions)}>
        {t('Duplicate')}
      </MenuItem>
      <MenuItem keys="S" onPress={() => actions.openSchedule(transactions)}>
        {isLinked ? t('View schedule') : t('Link to a schedule')}
      </MenuItem>
      {isLinked && (
        <MenuItem onPress={() => void actions.unlinkSchedule(transactions)}>
          {t('Unlink schedule')}
        </MenuItem>
      )}
      <MenuItem onPress={() => actions.createRule(transactions)}>
        {t('Create a rule')}
      </MenuItem>
      <MenuItem onPress={() => void actions.runRules(transactions)}>
        {t('Run rules')}
      </MenuItem>
    </>
  );
}
