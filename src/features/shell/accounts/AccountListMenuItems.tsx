import { useTranslation } from 'react-i18next';

import { useIsReadOnly } from '@/data';
import { MenuDivider, MenuItem } from '@/design-system';
import { useDialog } from '@/navigation';

type AccountListMenuItemsProps = {
  isAllOpen: boolean;
  onOpenAll: (isOpen: boolean) => void;
};

/** What a right click on the head of the account list offers. */
export function AccountListMenuItems({
  isAllOpen,
  onOpenAll,
}: AccountListMenuItemsProps) {
  const { t } = useTranslation();
  const addAccount = useDialog('add-account');
  const groupName = useDialog('account-group-name');
  const foldAll = (
    <MenuItem icon="chevrons-up-down" onPress={() => onOpenAll(!isAllOpen)}>
      {isAllOpen ? t('Fold all') : t('Unfold all')}
    </MenuItem>
  );
  if (useIsReadOnly()) return foldAll;
  return (
    <>
      <MenuItem icon="plus" onPress={() => addAccount.open()}>
        {t('Add account')}
      </MenuItem>
      <MenuItem icon="folder" onPress={() => groupName.open()}>
        {t('Add account group')}
      </MenuItem>
      <MenuDivider />
      {foldAll}
    </>
  );
}
