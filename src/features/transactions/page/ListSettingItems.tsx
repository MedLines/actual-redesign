import { useTranslation } from 'react-i18next';

import type { useRegisterColumns } from '../register/useRegisterColumns';
import type { useSplits } from '../register/useSplits';

import type { AccountView } from './accountView';
import type { AccountTransactions } from './useAccountTransactions';
import { useChartShown } from './useChartShown';
import { useExport } from './useExport';
import type { ListState } from './useListState';

import { usePreferenceActions } from '@/data';
import { MenuItem } from '@/design-system';
import { useDialog } from '@/navigation';

type ListSettingItemsProps = {
  title: string;
  view: AccountView;
  list: ListState;
  found: AccountTransactions;
  /** Only where the list has rows for the parts of a split. */
  splits?: ReturnType<typeof useSplits>;
  columns: ReturnType<typeof useRegisterColumns>;
};

/** How the page shows its transactions. */
export function ListSettingItems({
  title,
  view,
  list,
  found,
  splits,
  columns,
}: ListSettingItemsProps) {
  const { t } = useTranslation();
  const { setPreference } = usePreferenceActions();
  const { open } = useDialog('columns');
  const { run: exportList } = useExport();
  const chart = useChartShown(view);
  const showsBalance = columns.columns.some(({ id }) => id === 'balance');
  return (
    <>
      {view.accountId !== undefined && (
        <MenuItem onPress={() => void columns.toggle('balance')}>
          {showsBalance ? t('Hide running balance') : t('Show running balance')}
        </MenuItem>
      )}
      <MenuItem
        onPress={() =>
          void setPreference(
            `hide-reconciled-${view.id}`,
            found.hidesReconciled ? 'false' : 'true',
          )
        }
      >
        {found.hidesReconciled
          ? t('Show reconciled transactions')
          : t('Hide reconciled transactions')}
      </MenuItem>
      {splits && (
        <>
          <MenuItem onPress={() => void splits.toggleAll()}>
            {splits.areOpen
              ? t('Collapse split transactions')
              : t('Expand split transactions')}
          </MenuItem>
          <MenuItem onPress={() => open()}>{t('Columns')}</MenuItem>
        </>
      )}
      {list.sort?.field !== 'cleared' && (
        <MenuItem
          onPress={() =>
            list.setSort({ field: 'cleared', direction: 'ascending' })
          }
        >
          {t('Put uncleared first')}
        </MenuItem>
      )}
      {list.sort && (
        <MenuItem onPress={() => list.setSort(undefined)}>
          {t('Put the newest first again')}
        </MenuItem>
      )}
      <MenuItem onPress={() => void chart.toggle()}>
        {chart.isShown ? t('Hide the chart') : t('Show the chart')}
      </MenuItem>
      <MenuItem onPress={() => void exportList(title, found.query)}>
        {t('Export')}
      </MenuItem>
    </>
  );
}
