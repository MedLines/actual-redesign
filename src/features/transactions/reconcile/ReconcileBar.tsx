import { useTranslation } from 'react-i18next';

import type { Reconcile } from './useReconcile';

import { Button, FloatingBar } from '@/design-system';

/** Keeps the difference in sight while the card is out of view. */
export function ReconcileBar({ reconcile }: { reconcile: Reconcile }) {
  const { t } = useTranslation();
  const { difference, lock, stop } = reconcile;
  const isMatched = difference === 0;
  return (
    <FloatingBar
      label={isMatched ? t('All matched') : t('Difference')}
      value={difference}
      detail={isMatched ? undefined : t('Tick what your bank shows')}
    >
      {isMatched ? (
        <Button
          variant="light"
          isDisabled={lock.isPending}
          onPress={() => void lock.run()}
        >
          {t('Lock transactions')}
        </Button>
      ) : (
        <Button variant="onPopover" onPress={stop}>
          {t('Stop')}
        </Button>
      )}
    </FloatingBar>
  );
}
