import type { Ref } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import type { Reconcile } from './useReconcile';

import {
  AmountSummary,
  Button,
  Card,
  Facts,
  Inline,
  Stack,
  Text,
} from '@/design-system';

// As high as the card beside it.
const placeClass = css({ display: 'flex', flexDirection: 'column' });

type ReconcileCardProps = {
  ref?: Ref<HTMLDivElement>;
  reconcile: Reconcile;
};

/** What is still missing between the bank and what is cleared here. */
export function ReconcileCard({ ref, reconcile }: ReconcileCardProps) {
  const { t } = useTranslation();
  const { bankBalance, cleared, difference, stop, lock, addDifference } =
    reconcile;
  const isMatched = difference === 0;
  return (
    <div ref={ref} className={placeClass}>
      <Card isStretched>
        <Stack gap={16}>
          <AmountSummary
            title={isMatched ? t('All matched') : t('Difference')}
            value={difference}
            sign={isMatched ? 'auto' : 'always'}
          />
          <Facts
            facts={[
              { id: 'bank', label: t('Your bank says'), value: bankBalance },
              { id: 'cleared', label: t('Cleared here'), value: cleared },
            ]}
          />
          <Text as="p" tone="soft">
            {isMatched
              ? t('Lock them so they stay as they are.')
              : t('Tick the transactions your bank already shows.')}
          </Text>
          <Inline gap={8}>
            <Button onPress={stop}>{t('Stop')}</Button>
            {isMatched ? (
              <Button
                variant="main"
                isDisabled={lock.isPending}
                onPress={() => void lock.run()}
              >
                {lock.isPending ? t('Locking…') : t('Lock transactions')}
              </Button>
            ) : (
              <Button
                isDisabled={addDifference.isPending}
                onPress={() => void addDifference.run()}
              >
                {t('Add the difference')}
              </Button>
            )}
          </Inline>
        </Stack>
      </Card>
    </div>
  );
}
