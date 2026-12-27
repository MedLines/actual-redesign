import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useCurrentBudget } from '@/data';
import { IconButton, PageHeader, PageLayout, Stack } from '@/design-system';
import { paths } from '@/navigation';

type OutsidePageProps = {
  title: string;
  /** Where the cross goes. The open budget unless set, and none without one. */
  closeHref?: string;
  children: ReactNode;
};

/** A page that does not need an open budget. */
export function OutsidePage({ title, closeHref, children }: OutsidePageProps) {
  const { t } = useTranslation();
  const { data: budget } = useCurrentBudget();
  const href = closeHref ?? (budget ? paths.budget() : undefined);
  return (
    <PageLayout
      width="narrow"
      header={
        <PageHeader
          title={title}
          actions={
            href && <IconButton icon="close" label={t('Close')} href={href} />
          }
        />
      }
    >
      <Stack gap={16}>{children}</Stack>
    </PageLayout>
  );
}
