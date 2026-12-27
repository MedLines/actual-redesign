import { useTranslation } from 'react-i18next';

import { LineCard } from './LineCard';
import { LineRow } from './LineRow';
import type { ImportDraft } from './useImportDraft';

import { type ImportProblem, useMoney } from '@/data';
import { Icon, Text, useIsPhone } from '@/design-system';
import { parseLooseAmount, toCents } from '@/lib/money';

/** The lines without a date or an amount, with what the file says there. */
export function ProblemCard({ draft }: { draft: ImportDraft }) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { currency } = useMoney().settings;
  const { parsed, settings, problems } = draft;
  if (problems.length === 0 || !parsed) return null;
  const { mapping } = settings;

  const read = ({ row, field }: ImportProblem) => {
    if (parsed.kind === 'transactions') {
      const transaction = parsed.transactions[row];
      return {
        name: transaction?.payee_name ?? transaction?.notes ?? '',
        written:
          (field === 'date' ? transaction?.date : transaction?.amountText) ??
          '',
        amount: transaction?.amount ?? null,
      };
    }
    const cells = parsed.rows[row] ?? {};
    const cell = (column: string | null | undefined) =>
      cells[column ?? ''] ?? '';
    const amount = cell(mapping?.amount ?? mapping?.outflow);
    return {
      name: cell(mapping?.payee) || Object.values(cells).join(' '),
      written: field === 'date' ? cell(mapping?.date) : amount,
      amount: parseLooseAmount(amount),
    };
  };
  const reason = (field: ImportProblem['field'], written: string) => {
    if (field === 'date') {
      return written
        ? t('No date in “{{text}}”', { text: written })
        : t('The date is missing');
    }
    return written
      ? t('No amount in “{{text}}”', { text: written })
      : t('The amount is missing');
  };
  return (
    <LineCard
      isLast
      title={t('Could not be read')}
      total={<Text size="title">{problems.length}</Text>}
    >
      {problems.map(problem => {
        const { name, written, amount } = read(problem);
        const why = reason(problem.field, written);
        return (
          <LineRow
            key={problem.row}
            picture={
              <Text tone="negative">
                <Icon name="alert" size={20} />
              </Text>
            }
            name={name}
            detail={isPhone ? why : null}
            amount={amount === null ? null : toCents(amount, currency)}
            control={
              !isPhone && (
                <Text size="small" tone="soft" wrap="truncate">
                  {why}
                </Text>
              )
            }
          />
        );
      })}
    </LineCard>
  );
}
