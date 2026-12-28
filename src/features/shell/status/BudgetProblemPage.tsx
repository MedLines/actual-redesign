import { useTranslation } from 'react-i18next';

import { useOpenSample } from '../readOnly/useReadOnlyExits';

import { StatusPage } from './StatusPage';

import { BudgetSourceError, useDemoServer, useIsReadOnly } from '@/data';
import { Button } from '@/design-system';
import { paths } from '@/navigation';

/** For a budget on this device that cannot be read. */
export function BudgetProblemPage({ error }: { error: unknown }) {
  const { t } = useTranslation();
  const isFromActual = useIsReadOnly();
  const openSample = useOpenSample();
  const isDemo = useDemoServer() !== null;
  const tryAgain = (
    <Button onPress={() => window.location.reload()}>{t('Try again')}</Button>
  );
  if (isFromActual) {
    const isElsewhere =
      error instanceof BudgetSourceError && error.code === 'budget-in-use';
    return (
      <StatusPage
        icon="alert"
        title={
          isElsewhere
            ? t('Your budget is open in another tab')
            : t('Your budget would not open')
        }
        actions={
          <>
            {isElsewhere ? (
              tryAgain
            ) : (
              <Button href={paths.files()}>{t('See your budgets')}</Button>
            )}
            <Button variant="main" onPress={() => void openSample()}>
              {t('Back to the sample')}
            </Button>
          </>
        }
      >
        {isElsewhere
          ? t('Close that tab, then try again.')
          : t(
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
          {tryAgain}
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
