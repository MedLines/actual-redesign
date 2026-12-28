import { useTranslation } from 'react-i18next';

import { useHasBanks, useIsReadOnly } from '@/data';
import { IconButton, Menu, MenuItem, PageHeader } from '@/design-system';
import { paths, useDialog } from '@/navigation';

export function AccountsHeader() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const hasBanks = useHasBanks();
  const { open: search } = useDialog('search');
  return (
    <PageHeader
      title={t('Accounts')}
      actions={
        <Menu
          label={t('Options for the accounts')}
          align="end"
          trigger={
            <IconButton icon="more" label={t('Options')} look="raised" />
          }
        >
          <MenuItem onPress={() => search()}>{t('Search everything')}</MenuItem>
          {!isReadOnly && (
            <MenuItem href={paths.importTransactions()}>
              {t('Import a file')}
            </MenuItem>
          )}
          {hasBanks && (
            <MenuItem href={paths.banks()}>{t('Bank sync')}</MenuItem>
          )}
        </Menu>
      }
    />
  );
}
