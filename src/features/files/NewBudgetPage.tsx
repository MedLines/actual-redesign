import { useTranslation } from 'react-i18next';

import { ImportDialog } from './importing/ImportDialog';
import { NewBudgetForm } from './NewBudgetForm';
import { OutsidePage } from './OutsidePage';

import { useBudgetFiles, useServerStatus } from '@/data';
import { Card } from '@/design-system';
import { paths } from '@/navigation';

export function NewBudgetPage() {
  const { t } = useTranslation();
  const { data: files } = useBudgetFiles();
  const { data: server } = useServerStatus();
  if (!files || !server) return null;
  return (
    <OutsidePage
      title={t('New budget')}
      closeHref={files.length > 0 ? paths.files() : paths.welcome()}
    >
      <Card inset="form">
        <NewBudgetForm canSync={server.state === 'online' && server.signedIn} />
      </Card>
      <ImportDialog />
    </OutsidePage>
  );
}
