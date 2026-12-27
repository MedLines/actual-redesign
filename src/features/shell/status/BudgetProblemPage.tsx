import { useTranslation } from 'react-i18next';

import { StatusPage } from './StatusPage';

import { Button } from '@/design-system';
import { paths } from '@/navigation';

/** For a budget on this device that cannot be read. */
export function BudgetProblemPage() {
  const { t } = useTranslation();
  return (
    <StatusPage
      icon="alert"
      title={t('Your budget would not open')}
      actions={
        <>
          <Button variant="main" href={paths.files()}>
            {t('See your budgets')}
          </Button>
          <Button onPress={() => window.location.reload()}>
            {t('Try again')}
          </Button>
        </>
      }
    >
      {t(
        'The copy on this device could not be read. If it is on a server or has a backup, you can open that one.',
      )}
    </StatusPage>
  );
}
