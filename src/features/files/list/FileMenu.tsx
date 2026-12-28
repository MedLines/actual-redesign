import { useTranslation } from 'react-i18next';

import { fileIdOf } from './fileId';

import type { BudgetFile } from '@/data';
import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';
import { useDialog } from '@/navigation';

type FileMenuProps = {
  file: BudgetFile;
  isOpen: boolean;
};

export function FileMenu({ file, isOpen }: FileMenuProps) {
  const { t } = useTranslation();
  const rename = useDialog('rename-file');
  const duplicate = useDialog('duplicate-file');
  const backups = useDialog('backups');
  const remove = useDialog('delete-file');
  const fileId = fileIdOf(file);
  return (
    <Menu
      label={file.name}
      align="end"
      trigger={
        <IconButton
          icon="more"
          label={t('Options for {{name}}', { name: file.name })}
          size="row"
          look="quiet"
        />
      }
    >
      {file.id && file.state !== 'from-actual' && (
        <>
          <MenuItem icon="pencil" onPress={() => rename.open(fileId)}>
            {t('Rename')}
          </MenuItem>
          <MenuItem icon="copy" onPress={() => duplicate.open(fileId)}>
            {t('Duplicate')}
          </MenuItem>
          {isOpen && (
            <MenuItem icon="undo" onPress={() => backups.open(fileId)}>
              {t('Backups')}
            </MenuItem>
          )}
          <MenuDivider />
        </>
      )}
      <MenuItem icon="trash" onPress={() => remove.open(fileId)}>
        {t('Delete')}
      </MenuItem>
    </Menu>
  );
}
