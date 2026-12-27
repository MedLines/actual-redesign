import { useTranslation } from 'react-i18next';

import type { PayeeChanges } from './usePayeeChanges';
import type { PayeeWithTotals } from './usePayeeTotals';

import {
  Button,
  IconButton,
  Menu,
  MenuItem,
  SelectionBar,
} from '@/design-system';

type PayeeSelectionBarProps = {
  payees: readonly PayeeWithTotals[];
  changes: PayeeChanges;
  onMerge: () => void;
  onClear: () => void;
};

export function PayeeSelectionBar({
  payees,
  changes,
  onMerge,
  onClear,
}: PayeeSelectionBarProps) {
  const { t } = useTranslation();
  const areFavorites = payees.every(({ favorite }) => favorite);
  const thenClear = (change: Promise<void>) => {
    onClear();
    void change;
  };
  return (
    <SelectionBar count={payees.length} onClear={onClear} place="header">
      {payees.length > 1 && (
        <Button size="small" onPress={onMerge}>
          {t('Merge')}
        </Button>
      )}
      <Button
        size="small"
        onPress={() => thenClear(changes.setFavorite(payees, !areFavorites))}
      >
        {areFavorites ? t('Not a favorite') : t('Favorite')}
      </Button>
      <Button
        size="small"
        tone="danger"
        onPress={() => thenClear(changes.remove(payees))}
      >
        {t('Delete')}
      </Button>
      <Menu
        label={t('More')}
        trigger={
          <IconButton icon="more" label={t('More')} size="row" look="quiet" />
        }
      >
        <MenuItem onPress={() => thenClear(changes.setLearning(payees, true))}>
          {t('Remember their categories')}
        </MenuItem>
        <MenuItem onPress={() => thenClear(changes.setLearning(payees, false))}>
          {t('Stop remembering categories')}
        </MenuItem>
      </Menu>
    </SelectionBar>
  );
}
