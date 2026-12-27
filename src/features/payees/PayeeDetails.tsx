import { useTranslation } from 'react-i18next';

import { LatestPayments } from './LatestPayments';
import { PayeeFacts } from './PayeeFacts';
import type { PayeeChanges } from './usePayeeChanges';
import type { PayeeWithTotals } from './usePayeeTotals';

import { useIsReadOnly } from '@/data';
import { AmountSummary, Button, Heading, Stack } from '@/design-system';
import {
  DetailColumn,
  LastTwelveMonths,
  NameField,
  transactionsPath,
  useCategoryPicture,
  useDayText,
} from '@/features/shared';
import { paths, useDialog } from '@/navigation';

type PayeeDetailsProps = {
  payee: PayeeWithTotals;
  changes: PayeeChanges;
  /** A panel lies over the list, so it has what the list offers. */
  isInPanel?: boolean;
  /** Another payee takes its place, or none after it is deleted. */
  onReplaced: (id: string | null) => void;
};

/** What was paid to a payee, and everything you can change about it. */
export function PayeeDetails({
  payee,
  changes,
  isInPanel = false,
  onReplaced,
}: PayeeDetailsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const dayText = useDayText();
  const pictureOf = useCategoryPicture();
  const ruleDialog = useDialog('rule');
  const { id, name, count, total, lastDate, ruleCount } = payee;

  const summary = () => {
    if (lastDate === null) return t('Never used');
    const date = dayText(lastDate);
    return total > 0
      ? t('came in, last on {{date}}', { date })
      : t('spent, last on {{date}}', { date });
  };
  const rename = async (newName: string) => {
    const keptId = await changes.rename(payee, newName);
    if (keptId !== id) onReplaced(keptId);
  };
  const remove = () => {
    onReplaced(null);
    void changes.remove([payee]);
  };

  return (
    <DetailColumn
      actions={
        <>
          {count > 0 && (
            <Button
              href={transactionsPath({
                conditions: [{ field: 'payee', op: 'is', value: id }],
              })}
            >
              {t('{{count}} payments', {
                count,
                defaultValue_one: '{{count}} payment',
              })}
            </Button>
          )}
          {ruleCount > 0 && (
            <Button href={paths.rules(id)}>
              {t('{{count}} rules', {
                count: ruleCount,
                defaultValue_one: '{{count}} rule',
              })}
            </Button>
          )}
          {ruleCount === 0 && !isReadOnly && (
            <Button onPress={() => ruleDialog.open(`payee:${id}`)}>
              {t('Add a rule')}
            </Button>
          )}
          {(count === 0 || isInPanel) && !isReadOnly && (
            <Button tone="danger" onPress={remove}>
              {t('Delete')}
            </Button>
          )}
        </>
      }
    >
      <Stack gap={12}>
        <Stack gap={4}>
          {isReadOnly ? (
            <Heading level={2}>{name}</Heading>
          ) : (
            <NameField
              key={name}
              label={t('Name')}
              value={name}
              onRename={newName => void rename(newName)}
            />
          )}
          <AmountSummary
            title={t('Total')}
            isTitleShown={false}
            value={Math.abs(total)}
            detail={summary()}
          />
        </Stack>
        {count > 0 && (
          <LastTwelveMonths
            label={t('{{name}}, each of the last twelve months', { name })}
            hue={pictureOf(payee.usualCategory).hue}
            amountByMonth={payee.movedByMonth}
          />
        )}
        <PayeeFacts payee={payee} changes={changes} isInPanel={isInPanel} />
      </Stack>
      {!isInPanel && count > 0 && (
        <LatestPayments transactions={payee.transactions} />
      )}
    </DetailColumn>
  );
}
