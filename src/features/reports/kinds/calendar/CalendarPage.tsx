import { useTranslation } from 'react-i18next';

import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { CalendarView } from './CalendarView';

import type { CalendarMeta } from '@/data';

export function CalendarPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<CalendarMeta>) {
  const { t } = useTranslation();
  return (
    <ReportLayout
      frame={frame}
      filters={{ value: meta, onChange }}
      period={{
        value: meta.timeFrame,
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      explanation={t(
        'Green is what came in that day, orange is what went out. Every account counts, and so do transfers.',
      )}
    >
      <CalendarView meta={meta} size="page" />
    </ReportLayout>
  );
}
