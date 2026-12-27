import { useTranslation } from 'react-i18next';

import type { TagWithTotals } from './useTagTotals';

import { usePayees } from '@/data';
import { Facts, Heading, Stack } from '@/design-system';
import { sumBy } from '@/lib/collections';

const MOST_SHOWN = 10;

/** Who the tagged money went to, the most first. */
export function TagPayees({ tag }: { tag: TagWithTotals }) {
  const { t } = useTranslation();
  const { data: payees } = usePayees();
  if (!payees || tag.count === 0) return null;

  const names = new Map(payees.map(({ id, name }) => [id, name]));
  const totals = sumBy(
    tag.transactions,
    ({ payee }) => payee,
    ({ amount }) => amount,
  );
  const facts = [...totals]
    .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))
    .slice(0, MOST_SHOWN)
    .map(([payeeId, total]) => ({
      id: payeeId ?? 'none',
      label: names.get(payeeId ?? '') ?? t('No payee'),
      value: Math.abs(total),
    }));

  return (
    <Stack gap={4}>
      <Heading level={3} look="label">
        {tag.total > 0 ? t('Paid by') : t('Paid to')}
      </Heading>
      <Facts facts={facts} />
    </Stack>
  );
}
