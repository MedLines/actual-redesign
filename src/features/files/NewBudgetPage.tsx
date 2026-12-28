import { useTranslation } from 'react-i18next';

import { ImportDialog } from './importing/ImportDialog';
import { NewBudgetForm } from './NewBudgetForm';
import { OutsidePage } from './OutsidePage';
import { RealMoneyNotice } from './RealMoneyNotice';

import { useBudgetFiles, useDemoServer, useServerStatus } from '@/data';
import { Card, Stack } from '@/design-system';
import { paths } from '@/navigation';

export function NewBudgetPage() {
  const { t } = useTranslation();
  const { data: files } = useBudgetFiles();
  const { data: server } = useServerStatus();
  const isDemo = useDemoServer() !== null;
  if (!files || !server) return null;
  return (
    <OutsidePage
      title={t('New budget')}
      closeHref={files.length > 0 ? paths.files() : paths.welcome()}
    >
      <Card inset="form">
        <Stack gap={16}>
          <RealMoneyNotice />
          <NewBudgetForm
            canSync={server.state === 'online' && server.signedIn && !isDemo}
          />
        </Stack>
      </Card>
      <ImportDialog />
    </OutsidePage>
  );
}
