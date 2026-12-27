import { useTranslation } from 'react-i18next';

import type { ImportDraft } from './useImportDraft';
import { useRunImport } from './useRunImport';

import { useAccountBalances, useAccounts } from '@/data';
import {
  AmountSummary,
  Button,
  Card,
  CategoryBar,
  Facts,
  Inline,
  Select,
  Stack,
  Text,
} from '@/design-system';
import { sum } from '@/lib/money';

type ImportSummaryCardProps = {
  draft: ImportDraft;
  accountId: string | null;
  onAccountChange: (accountId: string | null) => void;
};

const NEW = 'new';

/** How much comes in, where it goes, and the button that does it. */
export function ImportSummaryCard({
  draft,
  accountId,
  onAccountChange,
}: ImportSummaryCardProps) {
  const { t } = useTranslation();
  const { data: accounts } = useAccounts();
  const { data: balances } = useAccountBalances();
  const { run, isPending, error } = useRunImport(draft, accountId);
  const lines = draft.lines ?? [];
  const added = lines.filter(({ choice }) => choice === 'add');
  const addCount = added.length;
  const updateCount = lines.filter(({ choice }) => choice === 'update').length;
  const problemCount = draft.problems.length;
  const readyCount = addCount + updateCount;
  const total = lines.length + problemCount + draft.tooOldCount;
  const amounts = added.map(({ candidate }) => candidate.amount);
  const balance = balances?.get(accountId ?? '')?.balance ?? 0;

  const details = [
    addCount > 0 && t('{{count}} new', { count: addCount }),
    updateCount > 0 && t('{{count}} to update', { count: updateCount }),
    problemCount > 0 &&
      t('{{count}} could not be read', { count: problemCount }),
    draft.tooOldCount > 0 &&
      t('{{count}} too old', { count: draft.tooOldCount }),
  ].filter(Boolean);
  const buttonText = () => {
    if (isPending) return t('Importing…');
    if (addCount > 0 && updateCount > 0) {
      return t('Import {{addCount}} and update {{updateCount}}', {
        addCount,
        updateCount,
      });
    }
    if (addCount > 0) {
      return t('Import {{count}} transactions', {
        count: addCount,
        defaultValue_one: 'Import {{count}} transaction',
      });
    }
    if (updateCount > 0) {
      return t('Update {{count}} transactions', {
        count: updateCount,
        defaultValue_one: 'Update {{count}} transaction',
      });
    }
    return t('Nothing to import');
  };
  return (
    <Card>
      <Stack gap={12}>
        <AmountSummary
          title={t('Ready to import')}
          value={String(readyCount)}
          unit={t('of {{total}}', { total })}
          detail={details.join(', ') || t('Everything is in the account')}
        />
        <CategoryBar
          hue="sky"
          share={total > 0 ? readyCount / total : 0}
          size="large"
        />
        <Facts
          facts={[
            {
              id: 'in',
              label: t('Money in'),
              value: sum(amounts.filter(amount => amount > 0)),
            },
            {
              id: 'out',
              label: t('Money out'),
              value: Math.abs(sum(amounts.filter(amount => amount < 0))),
            },
            {
              id: 'after',
              label: t('Balance after'),
              value: balance + sum(amounts),
            },
          ]}
        />
        <Inline justify="between" gap={16}>
          <Text weight="medium">{t('Into')}</Text>
          <Select
            isLabelHidden
            look="quiet"
            label={t('Account')}
            value={accountId ?? NEW}
            options={[
              ...(accounts ?? [])
                .filter(({ closed }) => !closed)
                .map(({ id, name }) => ({ id, label: name })),
              { id: NEW, label: t('A new account') },
            ]}
            onChange={id => onAccountChange(id === NEW ? null : id)}
          />
        </Inline>
        {error !== null && (
          <Text as="p" tone="negative">
            {t('Nothing was imported. Try again.')}
          </Text>
        )}
        <Button
          variant="main"
          size="large"
          isFullWidth
          isDisabled={readyCount === 0 || isPending}
          onPress={() => void run().catch(() => undefined)}
        >
          {buttonText()}
        </Button>
      </Stack>
    </Card>
  );
}
