import { useTranslation } from 'react-i18next';

import { Card, PageHeader, PageLayout, SkeletonRows } from '@/design-system';
import { paths } from '@/navigation';

/** Stands in for a report until its settings are read. */
export function LoadingReport() {
  const { t } = useTranslation();
  return (
    <PageLayout
      header={<PageHeader title={t('Report')} backHref={paths.reports()} />}
    >
      <Card>
        <SkeletonRows label={t('Loading the report')} />
      </Card>
    </PageLayout>
  );
}
