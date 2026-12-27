import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useReconciledQuestion } from '../shared/useReconciledQuestion';
import { useTransactionNames } from '../shared/useTransactionNames';

import { readCategorizeItem } from './categorizeItem';
import { useCategoryChoices } from './useCategoryChoices';

import { usePending, useTransactionActions, useTransactions } from '@/data';
import {
  Amount,
  Button,
  Dialog,
  EmptyState,
  Inline,
  PickGrid,
  Skeleton,
  Stack,
  Switched,
  Text,
} from '@/design-system';
import { useDayText, useUndoToast } from '@/features/shared';
import { useDialog } from '@/navigation';

type CategorizeStepsProps = {
  isOpen: boolean;
  item: string | null;
  onClose: () => void;
};

/** One transaction at a time. The next one comes as soon as this one has a category. */
export function CategorizeSteps({
  isOpen,
  item,
  onClose,
}: CategorizeStepsProps) {
  const { t } = useTranslation();
  const { month, transactionId } = readCategorizeItem(item);
  const { data } = useTransactions({
    scope: 'uncategorized',
    ...(month ? { start: `${month}-01`, end: `${month}-31` } : {}),
  });
  const { updateTransaction } = useTransactionActions();
  const { open: openTransaction } = useDialog('transaction');
  const showUndoToast = useUndoToast();
  const dayText = useDayText();
  const names = useTransactionNames();
  const [question, mayChange] = useReconciledQuestion();
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const [doneCount, setDoneCount] = useState(0);
  const [startId, setStartId] = useState(transactionId);

  const waiting = data?.transactions ?? [];
  const open = waiting.filter(({ id }) => !skipped.has(id));
  const current = open.find(({ id }) => id === startId) ?? open[0];
  const total = doneCount + waiting.length;
  const position = doneCount + skipped.size + 1;
  const choices = useCategoryChoices((current?.amount ?? 0) > 0);

  const skip = (id: string) => {
    setStartId(undefined);
    if (open.length > 1) setSkipped(new Set([...skipped, id]));
    else onClose();
  };
  const { run: pick, isPending } = usePending(async (category: string) => {
    if (!current || !(await mayChange([current], 'change'))) return;
    await updateTransaction(current.id, { category });
    showUndoToast(
      t('{{payee}} is in {{category}}', {
        payee: names.payeeName(current),
        category: names.categoryOf(category)?.name,
      }),
    );
    setStartId(undefined);
    setDoneCount(doneCount + 1);
    if (open.length === 1) onClose();
  });
  return (
    <>
      <Dialog
        title={current ? names.payeeName(current) : t('Uncategorized')}
        isOpen={isOpen}
        onOpenChange={onClose}
        actions={
          current && (
            <Inline gap={8} justify="between">
              <span role="status">
                <Text tone="soft">
                  {total > 1
                    ? t('{{position}} of {{total}}', { position, total })
                    : ''}
                </Text>
              </span>
              <Inline gap={8}>
                <Button
                  size="small"
                  onPress={() => openTransaction(current.id)}
                >
                  {t('Edit')}
                </Button>
                {total > 1 && (
                  <Button size="small" onPress={() => skip(current.id)}>
                    {t('Skip')}
                  </Button>
                )}
              </Inline>
            </Inline>
          )
        }
      >
        {current ? (
          <Switched id={current.id} order={position} axis="z">
            <Stack gap={16}>
              <Inline gap={12} layout="wrap">
                <Amount value={current.amount} sign="auto" />
                <Text tone="soft">{dayText(current.date)}</Text>
                <Text tone="soft">
                  {names.accountOf(current.account)?.name}
                </Text>
                {current.notes && <Text tone="soft">{current.notes}</Text>}
              </Inline>
              <PickGrid
                label={t('Category')}
                items={choices}
                onPick={id => {
                  if (!isPending) pick(id).catch(() => undefined);
                }}
              />
            </Stack>
          </Switched>
        ) : data ? (
          <EmptyState>{t('Everything has a category.')}</EmptyState>
        ) : (
          <Skeleton width="full" />
        )}
      </Dialog>
      {question}
    </>
  );
}
