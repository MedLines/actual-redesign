import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';

import { FileChoice } from './FileChoice';
import { ImportReview } from './ImportReview';

import {
  type ImportFile,
  useAccounts,
  useImportSettings,
  useIsReadOnly,
} from '@/data';
import { paths, useAddressState } from '@/navigation';

/** In the address in place of an account that will be made for the file. */
const NEW = 'new';
const MAX_BYTES = 20 * 1024 * 1024;

/** Brings the transactions of a file from the bank into an account. */
export function ImportPage() {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const [chosenId, setChosenId] = useAddressState('account');
  const [file, setFile] = useState<ImportFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { data: accounts } = useAccounts();
  const open = accounts?.filter(({ closed }) => !closed) ?? [];
  const usual =
    open.find(({ id }) => id === chosenId) ??
    open.find(({ offbudget }) => !offbudget) ??
    open[0];
  const accountId = chosenId === NEW ? null : (usual?.id ?? null);
  const { data: savedSettings } = useImportSettings(accountId ?? NEW);

  if (isReadOnly) return <Navigate to={paths.accounts()} replace />;
  if (!file || !accounts || !savedSettings) {
    return (
      <FileChoice
        accountId={accountId}
        error={error}
        onChoose={next => {
          const isTooLarge = next.bytes.length > MAX_BYTES;
          setFile(isTooLarge ? null : next);
          setError(
            isTooLarge
              ? t('This file is over 20 MB. Export a shorter period.')
              : null,
          );
        }}
      />
    );
  }
  return (
    <ImportReview
      // Each account remembers how its own files are read.
      key={accountId ?? NEW}
      file={file}
      accountId={accountId}
      savedSettings={savedSettings}
      onAccountChange={id => setChosenId(id ?? NEW)}
      onStop={() => setFile(null)}
      onFail={reason => {
        const { name } = file;
        setFile(null);
        setError(
          reason === 'unreadable'
            ? t(
                '{{name}} has no transactions we can read. Try a CSV or OFX file.',
                { name },
              )
            : t(
                '{{name}} could not be compared with your account. Choose it again.',
                { name },
              ),
        );
      }}
    />
  );
}
