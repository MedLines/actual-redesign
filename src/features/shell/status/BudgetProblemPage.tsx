import { useTranslation } from 'react-i18next';

import { useOpenSample } from '../fromActual/useOpenSample';

import { BudgetElsewherePage, isElsewhere } from './BudgetElsewherePage';
import { StatusPage } from './StatusPage';

import { BudgetSourceError, useDemoServer, useIsFromActual } from '@/data';
import { Button } from '@/design-system';
import { paths } from '@/navigation';

/** For a budget on this device that cannot be read. */
export function BudgetProblemPage({ error }: { error: unknown }) {
  const { t } = useTranslation();
  const isFromActual = useIsFromActual();
  const openSample = useOpenSample();
  const isDemo = useDemoServer() !== null;
  if (error instanceof BudgetSourceError && isElsewhere(error)) {
    return <BudgetElsewherePage code={error.code} />;
  }
  if (isFromActual) {
    return (
      <StatusPage
        icon="alert"
        title={t('Your budget would not open')}
        actions={
          <>
            <Button href={paths.files()}>{t('See your budgets')}</Button>
            <Button variant="main" onPress={() => void openSample()}>
              {t('Back to the sample')}
            </Button>
          </>
        }
      >
        {t(
          'The copy in this browser could not be read. Open the file from Actual again.',
        )}
      </StatusPage>
    );
  }
  return (
    <StatusPage
      icon="alert"
      title={t('Your budget would not open')}
      actions={
        <>
          <Button onPress={() => window.location.reload()}>
            {t('Try again')}
          </Button>
          <Button variant="main" href={paths.files()}>
            {t('See your budgets')}
          </Button>
        </>
      }
    >
      {isDemo
        ? t(
            'The copy in this browser could not be read. If it has a backup, you can open that one.',
          )
        : t(
            'The copy on this device could not be read. If it is on a server or has a backup, you can open that one.',
          )}
    </StatusPage>
  );
}
