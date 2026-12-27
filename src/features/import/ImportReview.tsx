import { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { FileSettingsCard } from './FileSettingsCard';
import { ImportSummaryCard } from './ImportSummaryCard';
import { LineCards } from './LineCards';
import { useImportDraft } from './useImportDraft';

import type { ImportFile, ImportSettings } from '@/data';
import {
  Button,
  IconButton,
  PageHeader,
  PageLayout,
  SkeletonRows,
  useIsPhone,
} from '@/design-system';

type ImportReviewProps = {
  file: ImportFile;
  /** `null` makes a new account for it. */
  accountId: string | null;
  savedSettings: ImportSettings;
  onAccountChange: (accountId: string | null) => void;
  onStop: () => void;
  /** The file cannot be read, or not be compared with the account. */
  onFail: (reason: 'unreadable' | 'not-compared') => void;
};

/** What the file holds, how it is read, and what each line will do. */
export function ImportReview({
  file,
  accountId,
  savedSettings,
  onAccountChange,
  onStop,
  onFail,
}: ImportReviewProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const draft = useImportDraft({ file, accountId, savedSettings });
  const { parsed, error, previewError, lines } = draft;
  const isUnreadable =
    Boolean(error) ||
    (parsed?.kind === 'transactions' && parsed.transactions.length === 0);
  const problem = isUnreadable
    ? 'unreadable'
    : previewError
      ? 'not-compared'
      : null;
  const fail = useEffectEvent(onFail);
  useEffect(() => {
    if (problem) fail(problem);
  }, [problem]);

  const summary = (
    <ImportSummaryCard
      draft={draft}
      accountId={accountId}
      onAccountChange={onAccountChange}
    />
  );
  const cards = lines ? (
    <LineCards draft={draft} lines={lines} accountId={accountId} />
  ) : (
    <SkeletonRows label={t('Reading the file')} />
  );
  const settings = parsed && <FileSettingsCard draft={draft} parsed={parsed} />;
  const header = (
    <PageHeader
      title={file.name}
      actions={
        isPhone ? (
          <IconButton
            icon="close"
            label={t('Choose another file')}
            look="raised"
            onPress={onStop}
          />
        ) : (
          <Button onPress={onStop}>{t('Choose another file')}</Button>
        )
      }
    />
  );
  if (isPhone) {
    return (
      <PageLayout header={header}>
        {summary}
        {cards}
        {settings}
      </PageLayout>
    );
  }
  return (
    <PageLayout
      header={header}
      side={
        <>
          {summary}
          {settings}
        </>
      }
    >
      {cards}
    </PageLayout>
  );
}
