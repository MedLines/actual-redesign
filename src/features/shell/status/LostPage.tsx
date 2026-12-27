import { useTranslation } from 'react-i18next';

import { StatusPage } from './StatusPage';

import { Button } from '@/design-system';
import { paths } from '@/navigation';

export function LostPage() {
  const { t } = useTranslation();
  return (
    <StatusPage
      icon="search"
      title={t('This page does not exist')}
      actions={
        <Button variant="main" href={paths.budget()}>
          {t('Go to Budget')}
        </Button>
      }
    >
      {t('The link may be old. Your budget is still here.')}
    </StatusPage>
  );
}
