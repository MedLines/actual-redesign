import { useTranslation } from 'react-i18next';

import type { OverviewCards } from './useOverviewCards';

import { useIsReadOnly } from '@/data';
import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';
import { useDialog } from '@/navigation';

/** Chooses the cards of the overview, and leads to the saved reports. */
export function OverviewMenu({ cards }: { cards: OverviewCards }) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const savedReports = useDialog('saved-reports');
  const newDashboard = useDialog('new-dashboard');
  return (
    <Menu
      label={t('Choose cards')}
      align="end"
      trigger={
        <IconButton icon="more" look="quiet" label={t('Choose cards')} />
      }
    >
      {cards.choices.map(({ id, label }) => (
        <MenuItem key={id} onPress={() => void cards.toggle(id)}>
          {label}
        </MenuItem>
      ))}
      <MenuDivider />
      <MenuItem onPress={() => savedReports.open()}>
        {t('Saved reports')}
      </MenuItem>
      {!isReadOnly && (
        <MenuItem onPress={() => newDashboard.open()}>
          {t('New dashboard')}
        </MenuItem>
      )}
    </Menu>
  );
}
