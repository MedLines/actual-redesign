import { useTranslation } from 'react-i18next';

import { Button, EmptyState, PageHeader, PageLayout } from '@/design-system';
import { paths } from '@/navigation';

/** Stands in for a report that is no longer there. */
export function MissingReport() {
  const { t } = useTranslation();
  return (
    <PageLayout
      header={<PageHeader title={t('Report')} backHref={paths.reports()} />}
    >
      <EmptyState
        action={<Button href={paths.reports()}>{t('Back to reports')}</Button>}
      >
        {t('This report was removed.')}
      </EmptyState>
    </PageLayout>
  );
}
