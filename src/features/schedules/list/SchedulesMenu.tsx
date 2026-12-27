import { useTranslation } from 'react-i18next';

import {
  readScheduleSort,
  type ScheduleSortColumn,
  scheduleSortColumns,
} from './scheduleRows';

import {
  useDevicePreferences,
  useIsReadOnly,
  usePreferenceActions,
} from '@/data';
import {
  IconButton,
  Menu,
  MenuDivider,
  MenuItem,
  MenuSection,
} from '@/design-system';
import { useDialog } from '@/navigation';

export function SchedulesMenu() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const findDialog = useDialog('find-schedules');
  const lengthDialog = useDialog('upcoming-length');
  const showsCompleted = preferences?.['schedules.showCompleted'] ?? false;
  const { column, direction } = readScheduleSort(
    preferences?.['schedules.sort'],
  );

  const columnNames: Record<ScheduleSortColumn, string> = {
    date: t('Date'),
    name: t('Name'),
    payee: t('Payee'),
    account: t('Account'),
  };
  const directionName = () => {
    if (column === 'date') {
      return direction === 'asc' ? t('Soonest first') : t('Latest first');
    }
    return direction === 'asc' ? t('A to Z') : t('Z to A');
  };
  const sortBy = (next: ScheduleSortColumn) => {
    const isReversed = next === column && direction === 'asc';
    void setDevicePreferences({
      'schedules.sort': `${next}:${isReversed ? 'desc' : 'asc'}`,
    });
  };

  return (
    <Menu
      label={t('Schedule options')}
      trigger={
        <IconButton icon="more" label={t('Schedule options')} look="quiet" />
      }
    >
      {!isReadOnly && (
        <>
          <MenuItem onPress={() => findDialog.open()}>
            {t('Find schedules')}
          </MenuItem>
          <MenuItem onPress={() => lengthDialog.open()}>
            {t('Change upcoming length')}
          </MenuItem>
        </>
      )}
      <MenuItem
        isSelected={showsCompleted}
        onPress={() =>
          void setDevicePreferences({
            'schedules.showCompleted': !showsCompleted,
          })
        }
      >
        {t('Show completed')}
      </MenuItem>
      <MenuDivider />
      <MenuSection label={t('Sort by')}>
        {scheduleSortColumns.map(id => (
          <MenuItem
            key={id}
            isSelected={id === column}
            detail={id === column ? directionName() : undefined}
            onPress={() => sortBy(id)}
          >
            {columnNames[id]}
          </MenuItem>
        ))}
      </MenuSection>
    </Menu>
  );
}
