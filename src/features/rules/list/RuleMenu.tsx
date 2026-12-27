import { useTranslation } from 'react-i18next';

import { useRuleRowActions } from './useRuleRowActions';
import type { RuleRowData } from './useRuleRows';

import { useIsReadOnly } from '@/data';
import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';

type RuleMenuProps = {
  row: RuleRowData;
  /** What the rule does, to tell this menu from the others. */
  name: string;
};

export function RuleMenu({ row, name }: RuleMenuProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { edit, showMatches, apply, remove } = useRuleRowActions(row);
  const isOfSchedule = row.scheduleId !== null;
  const canDelete = !isOfSchedule && !isReadOnly;
  const label = t('Actions for {{name}}', { name });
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
      {!isReadOnly && (
        <MenuItem onPress={edit}>
          {isOfSchedule ? t('Edit schedule') : t('Edit rule')}
        </MenuItem>
      )}
      <MenuItem onPress={showMatches}>{t('Show what it matched')}</MenuItem>
      {!isReadOnly && (
        <MenuItem onPress={apply}>{t('Run it on old transactions')}</MenuItem>
      )}
      {canDelete && <MenuDivider />}
      {canDelete && (
        <MenuItem onPress={() => void remove()}>{t('Delete')}</MenuItem>
      )}
    </Menu>
  );
}
