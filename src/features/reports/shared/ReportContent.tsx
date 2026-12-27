import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { FilterConditions } from '@/data';
import { Button, EmptyState, Text } from '@/design-system';

type ReportContentProps<Report> = {
  query: { data: Report | undefined; isError: boolean; refetch: () => unknown };
  /** With filters on, they may be the reason that there is nothing. */
  filters?: Partial<FilterConditions>;
  isEmpty?: (report: Report) => boolean;
  /** What will stand here, and what it needs. */
  emptyText: string;
  children: (report: Report) => ReactNode;
};

/** What a report shows while it is worked out, when that fails, and when there is nothing to show. */
export function ReportContent<Report>({
  query,
  filters,
  isEmpty,
  emptyText,
  children,
}: ReportContentProps<Report>) {
  const { t } = useTranslation();
  const { data, isError, refetch } = query;
  if (isError) {
    return (
      <EmptyState
        action={
          <Button size="small" onPress={() => void refetch()}>
            {t('Try again')}
          </Button>
        }
      >
        {t('This report could not be worked out.')}
      </EmptyState>
    );
  }
  if (data === undefined) {
    return (
      <div data-waiting>
        <Text as="p" size="small" tone="dim">
          {t('Working it out…')}
        </Text>
      </div>
    );
  }
  if (isEmpty?.(data)) {
    return (
      <EmptyState>
        {filters?.conditions?.length
          ? t('Nothing matches the filters.')
          : emptyText}
      </EmptyState>
    );
  }
  return children(data);
}
