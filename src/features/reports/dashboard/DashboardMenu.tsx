import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import {
  type DashboardPage,
  useDashboardActions,
  useDashboardPages,
  useIsReadOnly,
} from '@/data';
import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';
import { useUndoToast } from '@/features/shared';
import { paths, useDialog } from '@/navigation';

type DashboardMenuProps = { page: DashboardPage; onExport: () => void };

/** What can be done with a whole dashboard. */
export function DashboardMenu({ page, onExport }: DashboardMenuProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const navigate = useNavigate();
  const tell = useUndoToast();
  const { data: pages = [] } = useDashboardPages();
  const { deleteDashboardPage, moveDashboardPage, resetDashboardPage } =
    useDashboardActions();
  const newDashboard = useDialog('new-dashboard');
  const rename = useDialog('rename-dashboard');
  const importCards = useDialog('import-dashboard');
  const index = pages.findIndex(({ id }) => id === page.id);

  const reset = async () => {
    await resetDashboardPage(page.id);
    tell(t('The first cards are back'));
  };
  const remove = async () => {
    const next = pages.find(({ id }) => id !== page.id);
    await deleteDashboardPage(page.id);
    void navigate(paths.reports(next?.id), { replace: true });
    tell(t('{{name}} is deleted', { name: page.name }));
  };
  const move = async (targetId: string | null) => {
    await moveDashboardPage(page.id, targetId);
    tell(t('Dashboards are rearranged'));
  };

  return (
    <Menu
      label={t('Dashboard options')}
      align="end"
      trigger={
        <IconButton icon="more" look="quiet" label={t('Dashboard options')} />
      }
    >
      {!isReadOnly && (
        <>
          <MenuItem onPress={() => newDashboard.open()}>
            {t('New dashboard')}
          </MenuItem>
          <MenuItem onPress={() => rename.open()}>{t('Rename')}</MenuItem>
          {index > 0 && (
            <MenuItem onPress={() => void move(pages[index - 1]?.id ?? null)}>
              {t('Move left')}
            </MenuItem>
          )}
          {index < pages.length - 1 && (
            <MenuItem onPress={() => void move(pages[index + 2]?.id ?? null)}>
              {t('Move right')}
            </MenuItem>
          )}
          <MenuItem onPress={() => void reset()}>
            {t('Reset the cards')}
          </MenuItem>
          <MenuDivider />
          <MenuItem onPress={() => importCards.open()}>{t('Import')}</MenuItem>
        </>
      )}
      <MenuItem onPress={onExport}>{t('Export')}</MenuItem>
      {pages.length > 1 && !isReadOnly && (
        <>
          <MenuDivider />
          <MenuItem onPress={() => void remove()}>
            {t('Delete dashboard')}
          </MenuItem>
        </>
      )}
    </Menu>
  );
}
