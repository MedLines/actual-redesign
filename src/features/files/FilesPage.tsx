import { useTranslation } from 'react-i18next';

import { ActionRow } from './ActionRow';
import { ImportDialog } from './importing/ImportDialog';
import { FileDialogs } from './list/FileDialogs';
import { fileIdOf } from './list/fileId';
import { FileRow } from './list/FileRow';
import { ServerLine } from './list/ServerLine';
import { OutsidePage } from './OutsidePage';

import { useBudgetFiles, useCurrentBudget, useIsReadOnly } from '@/data';
import {
  Button,
  Card,
  EmptyState,
  type Hue,
  ItemList,
  SkeletonRows,
} from '@/design-system';
import { paths, useDialog } from '@/navigation';

const hues: readonly Hue[] = ['sky', 'plum', 'leaf', 'amber', 'sea', 'pink'];

/** Every budget on this device and on the server. */
export function FilesPage() {
  const { t } = useTranslation();
  const { data: files } = useBudgetFiles();
  const { data: openBudget } = useCurrentBudget();
  const importBudget = useDialog('import-budget');
  // The budgets of Actual that are open here have no server.
  const isReadOnly = useIsReadOnly();
  return (
    <OutsidePage title={t('Budgets')}>
      <Card inset="rows">
        {!files && <SkeletonRows label={t('Loading the budgets')} />}
        {files?.length === 0 && (
          <EmptyState icon="folder">
            {t('There is no budget in this browser yet')}
          </EmptyState>
        )}
        {files && files.length > 0 && (
          <ItemList label={t('Budgets')} hasLines>
            {files.map((file, index) => (
              <FileRow
                key={fileIdOf(file)}
                file={file}
                hue={hues[index % hues.length] ?? 'gray'}
                isOpen={file.id !== null && file.id === openBudget?.id}
              />
            ))}
          </ItemList>
        )}
      </Card>
      <ActionRow>
        <Button variant="main" href={paths.newBudget()}>
          {t('New budget')}
        </Button>
        <Button onPress={() => importBudget.open('actual')}>
          {t('Open your Actual budget')}
        </Button>
        <Button onPress={() => importBudget.open()}>
          {t('Import from YNAB')}
        </Button>
      </ActionRow>
      {!isReadOnly && <ServerLine />}
      <FileDialogs />
      <ImportDialog />
    </OutsidePage>
  );
}
