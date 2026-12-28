import { useTranslation } from 'react-i18next';

import { useOpenSample } from './useOpenSample';

import { useCurrentBudget } from '@/data';
import { Banner, Button } from '@/design-system';
import { useDialog } from '@/navigation';

/** Says where the changes to a budget from Actual go, and how to take them back. */
export function FromActualBanner({ onClose }: { onClose?: () => void }) {
  const { t } = useTranslation();
  const { data: budget } = useCurrentBudget();
  const openSample = useOpenSample();
  const exporting = useDialog('export-budget');
  if (!budget) return null;
  return (
    <Banner
      title={t('You are in a copy of {{name}}', { name: budget.name })}
      icon="copy"
      hue="sky"
      actions={
        <>
          <Button size="small" onPress={() => void openSample()}>
            {t('Back to the sample')}
          </Button>
          <Button size="small" onPress={() => exporting.open()}>
            {t('Export to Actual')}
          </Button>
        </>
      }
      onClose={onClose}
    >
      {t('Changes stay in this browser until you export them.')}
    </Banner>
  );
}
