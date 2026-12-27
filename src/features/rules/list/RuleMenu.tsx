import { useTranslation } from 'react-i18next';

import { useRuleRowActions } from './useRuleRowActions';
import type { RuleRowData } from './useRuleRows';

import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';

type RuleMenuProps = {
  row: RuleRowData;
  /** What the rule does, to tell this menu from the others. */
  name: string;
};

export function RuleMenu({ row, name }: RuleMenuProps) {
  const { t } = useTranslation();
  const { edit, showMatches, apply, remove } = useRuleRowActions(row);
  const isOfSchedule = row.scheduleId !== null;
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
      <MenuItem onPress={edit}>
        {isOfSchedule ? t('Edit schedule') : t('Edit rule')}
      </MenuItem>
      <MenuItem onPress={showMatches}>{t('Show what it matched')}</MenuItem>
      <MenuItem onPress={apply}>{t('Run it on old transactions')}</MenuItem>
      {!isOfSchedule && <MenuDivider />}
      {!isOfSchedule && (
        <MenuItem onPress={() => void remove()}>{t('Delete')}</MenuItem>
      )}
    </Menu>
  );
}
