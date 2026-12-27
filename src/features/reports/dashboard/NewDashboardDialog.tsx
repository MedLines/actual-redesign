import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { NameDialog } from '../shared/NameDialog';

import { useDashboardActions } from '@/data';
import { useUndoToast } from '@/features/shared';
import { paths, useFormDialog } from '@/navigation';

/** Names a new dashboard and opens it. */
export function NewDashboardDialog() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tell = useUndoToast();
  const { createDashboardPage } = useDashboardActions();
  const dialog = useFormDialog('new-dashboard');
  return (
    <NameDialog
      key={dialog.key}
      title={t('New dashboard')}
      saveLabel={t('Add')}
      isOpen={dialog.isOpen}
      onClose={dialog.close}
      onSave={async name => {
        const id = await createDashboardPage(name);
        void navigate(paths.reports(id), { replace: true });
        tell(t('{{name}} is added', { name }));
      }}
    />
  );
}
