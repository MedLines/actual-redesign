import { useTranslation } from 'react-i18next';

import { NameDialog } from '../shared/NameDialog';

import { type DashboardPage, useDashboardActions } from '@/data';
import { useUndoToast } from '@/features/shared';
import { useFormDialog } from '@/navigation';

/** Gives a dashboard another name. */
export function RenameDashboardDialog({ page }: { page: DashboardPage }) {
  const { t } = useTranslation();
  const tell = useUndoToast();
  const { renameDashboardPage } = useDashboardActions();
  const dialog = useFormDialog('rename-dashboard');
  return (
    <NameDialog
      key={dialog.key}
      title={t('Rename dashboard')}
      saveLabel={t('Rename')}
      name={page.name}
      isOpen={dialog.isOpen}
      onClose={dialog.close}
      onSave={async name => {
        dialog.close();
        await renameDashboardPage(page.id, name);
        tell(t('Renamed to {{name}}', { name }));
      }}
    />
  );
}
