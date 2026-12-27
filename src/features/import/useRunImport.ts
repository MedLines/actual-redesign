import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { toCandidate } from './importLines';
import type { ImportDraft } from './useImportDraft';

import {
  useAccountActions,
  useImportExportActions,
  usePending,
  useTransactionActions,
} from '@/data';
import { useUndoToast } from '@/features/shared';
import { paths } from '@/navigation';

/** Puts the lines in the account, remembers how the file was read, and opens the account. */
export function useRunImport(draft: ImportDraft, accountId: string | null) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { createAccountWithTransactions } = useAccountActions();
  const { importTransactions } = useTransactionActions();
  const { saveImportSettings } = useImportExportActions();
  const showUndoToast = useUndoToast();

  return usePending(async () => {
    const { lines, settings, choices, pickedCategories, file } = draft;
    if (!lines) return;
    const candidates = lines.map(line => ({
      ...toCandidate(line),
      pickedCategory: pickedCategories.get(line.row),
    }));
    const options = {
      defaultCleared: choices.clears,
      reimportDeleted: settings.reimportDeleted,
    };
    const { accountId: id, added } =
      accountId === null
        ? await createAccountWithTransactions(
            { name: file.name.replace(/\.\w+$/, ''), offbudget: false },
            candidates,
            options,
          )
        : {
            accountId,
            ...(await importTransactions(accountId, candidates, options)),
          };
    await saveImportSettings(id, {
      ...settings,
      dateFormat: draft.chosenDateFormat,
    });
    const updateCount = lines.filter(
      ({ choice }) => choice === 'update',
    ).length;
    void navigate(paths.account(id));
    const imported = t('{{count}} transactions imported', {
      count: added.length,
      defaultValue_one: '{{count}} transaction imported',
    });
    const changed = t('{{count}} transactions updated', {
      count: updateCount,
      defaultValue_one: '{{count}} transaction updated',
    });
    showUndoToast(
      [added.length > 0 && imported, updateCount > 0 && changed]
        .filter(Boolean)
        .join(', '),
    );
  });
}
