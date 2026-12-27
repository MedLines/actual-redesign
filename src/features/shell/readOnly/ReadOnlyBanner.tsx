import { useTranslation } from 'react-i18next';

import { useReadOnlyExits } from './useReadOnlyExits';

import { useCurrentBudget } from '@/data';
import { Banner, Button } from '@/design-system';

/** Says what a budget from Actual can do here, and how to leave it. */
export function ReadOnlyBanner({ onClose }: { onClose?: () => void }) {
  const { t } = useTranslation();
  const { data: budget } = useCurrentBudget();
  const { openSample, removeBudget } = useReadOnlyExits();
  if (!budget) return null;
  return (
    <Banner
      title={t('{{name}} is read only here', { name: budget.name })}
      icon="eye"
      hue="sky"
      actions={
        <>
          <Button size="small" onPress={() => void openSample()}>
            {t('Back to the sample')}
          </Button>
          <Button size="small" onPress={() => void removeBudget()}>
            {t('Remove it')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      {t('It stays in this browser. Nothing is uploaded.')}
    </Banner>
  );
}
