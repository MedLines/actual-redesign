import { useTranslation } from 'react-i18next';

import type { ScheduleRowData } from './scheduleRows';
import { useScheduleActionGroups } from './useScheduleActionGroups';

import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';

export function ScheduleRowMenu({ row }: { row: ScheduleRowData }) {
  const { t } = useTranslation();
  const actionGroupsOf = useScheduleActionGroups();
  const [first = [], second = []] = actionGroupsOf(row);
  const label = t('Actions for {{name}}', { name: row.name });
  return (
    <Menu
      label={label}
      trigger={
        <IconButton
          icon="more"
          label={label}
          size="row"
          look="quiet"
          hasTooltip={false}
        />
      }
    >
      {first.map(({ id, label: text, onPress }) => (
        <MenuItem key={id} onPress={onPress}>
          {text}
        </MenuItem>
      ))}
      <MenuDivider />
      {second.map(({ id, label: text, onPress }) => (
        <MenuItem key={id} onPress={onPress}>
          {text}
        </MenuItem>
      ))}
    </Menu>
  );
}
