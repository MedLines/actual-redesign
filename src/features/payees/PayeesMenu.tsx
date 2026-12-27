import { useTranslation } from 'react-i18next';

import { useIsReadOnly, usePreferenceActions, usePreferences } from '@/data';
import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type PayeesMenuProps = {
  hasUnused: boolean;
  onlyUnused: boolean;
  onOnlyUnusedChange: (onlyUnused: boolean) => void;
  onDeleteUnused: () => void;
};

export function PayeesMenu({
  hasUnused,
  onlyUnused,
  onOnlyUnusedChange,
  onDeleteUnused,
}: PayeesMenuProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: preferences } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const showUndoToast = useUndoToast();
  const isLearning = preferences?.['learn-categories'] !== 'false';

  const toggleLearning = async () => {
    await setPreference('learn-categories', isLearning ? 'false' : 'true');
    showUndoToast(
      isLearning
        ? t('Categories are not remembered anymore')
        : t('Categories you pick are remembered'),
    );
  };

  return (
    <Menu
      label={t('Payee options')}
      trigger={
        <IconButton icon="more" label={t('Payee options')} look="quiet" />
      }
    >
      {!isReadOnly && (
        <MenuItem isSelected={isLearning} onPress={() => void toggleLearning()}>
          {t('Remember categories')}
        </MenuItem>
      )}
      <MenuItem
        isSelected={onlyUnused}
        onPress={() => onOnlyUnusedChange(!onlyUnused)}
      >
        {t('Show unused only')}
      </MenuItem>
      {!isReadOnly && <MenuDivider />}
      {!isReadOnly && (
        <MenuItem isDisabled={!hasUnused} onPress={onDeleteUnused}>
          {t('Delete unused payees')}
        </MenuItem>
      )}
    </Menu>
  );
}
