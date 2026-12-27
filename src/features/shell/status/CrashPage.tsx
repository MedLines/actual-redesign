import { useTranslation } from 'react-i18next';
import { useRouteError } from 'react-router';

import { StatusPage } from './StatusPage';

import { Button, Text } from '@/design-system';
import { paths } from '@/navigation';

/** Takes the place of a page that stopped working. */
export function CrashPage() {
  const { t } = useTranslation();
  const problem = useRouteError();
  return (
    <StatusPage
      icon="alert"
      title={t('This page stopped working')}
      actions={
        <>
          <Button href={paths.files()}>{t('Open another budget')}</Button>
          <Button variant="main" onPress={() => window.location.reload()}>
            {t('Load again')}
          </Button>
        </>
      }
    >
      {t(
        'What you saved is safe. Something that you were still typing may be lost.',
      )}
      {problem instanceof Error && (
        <Text as="p" size="small" tone="dim" align="center">
          {problem.message}
        </Text>
      )}
    </StatusPage>
  );
}
