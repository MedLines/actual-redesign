import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { useFreeName } from '../useFreeName';

import { BackupsDialog } from './BackupsDialog';
import { DeleteFileDialog } from './DeleteFileDialog';
import { fileIdOf } from './fileId';

import { useBudgetFiles, useDemoServer, useFileActions } from '@/data';
import { toast } from '@/design-system';
import { NameDialog } from '@/features/shared';
import { PasswordDialog } from '@/features/sync';
import { paths, useFormDialog } from '@/navigation';

/** What the menu of a budget opens. */
export function FileDialogs() {
  const { t } = useTranslation();
  const isDemo = useDemoServer() !== null;
  const navigate = useNavigate();
  const { data: files = [] } = useBudgetFiles();
  const { renameBudget, duplicateBudget, downloadBudget } = useFileActions();
  const rename = useFormDialog('rename-file');
  const duplicate = useFormDialog('duplicate-file');
  const password = useFormDialog('budget-password');
  const remove = useFormDialog('delete-file');
  const freeName = useFreeName();
  /** An address can also name one from Actual, which stays as it came. */
  const canChange = (fileId: string | null) =>
    files.some(
      file => fileIdOf(file) === fileId && file.state !== 'from-actual',
    );
  const nameOf = (fileId: string | null) =>
    files.find(file => fileIdOf(file) === fileId)?.name ?? '';
  const oldName = nameOf(rename.itemId);
  const removed = files.find(file => fileIdOf(file) === remove.itemId);

  return (
    <>
      <NameDialog
        key={`rename-${rename.key}`}
        title={t('Rename budget')}
        savedName={oldName}
        submitLabel={t('Rename')}
        isOpen={rename.isOpen && canChange(rename.itemId)}
        onClose={rename.close}
        onSave={async name => {
          if (rename.itemId) await renameBudget(rename.itemId, name);
          toast({ text: t('Budget renamed') });
        }}
      />
      <NameDialog
        key={`duplicate-${duplicate.key}`}
        title={t('Duplicate {{name}}', { name: nameOf(duplicate.itemId) })}
        suggestedName={freeName(
          t('{{name}} copy', { name: nameOf(duplicate.itemId) }),
        )}
        submitLabel={t('Duplicate')}
        isOpen={duplicate.isOpen && canChange(duplicate.itemId)}
        onClose={duplicate.close}
        onSave={async name => {
          if (duplicate.itemId) await duplicateBudget(duplicate.itemId, name);
          toast({ text: t('{{name}} is in this browser', { name }) });
        }}
      />
      <PasswordDialog
        key={`password-${password.key}`}
        title={t('This budget is encrypted')}
        submitLabel={t('Open budget')}
        pendingLabel={t('Opening…')}
        isOpen={password.isOpen}
        onClose={password.close}
        onSubmit={async text => {
          if (!password.itemId) return;
          await downloadBudget(password.itemId, { password: text });
          void navigate(paths.budget());
        }}
      >
        {isDemo
          ? t('Enter its password to open it.')
          : t('Enter the password that was set on another device.')}
      </PasswordDialog>
      {removed && (
        <DeleteFileDialog
          key={`delete-${remove.key}`}
          file={removed}
          isOpen={remove.isOpen}
          onClose={remove.close}
        />
      )}
      <BackupsDialog />
    </>
  );
}
