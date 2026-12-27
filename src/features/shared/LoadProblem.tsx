import { useTranslation } from 'react-i18next';

import { Button, Card, EmptyState } from '@/design-system';

/** In place of a list that could not be read. */
export function LoadProblem({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Card isStretched>
      <EmptyState action={<Button onPress={onRetry}>{t('Try again')}</Button>}>
        {t('This could not be loaded.')}
      </EmptyState>
    </Card>
  );
}
