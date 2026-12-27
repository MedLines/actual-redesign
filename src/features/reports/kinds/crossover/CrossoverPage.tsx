import { useTranslation } from 'react-i18next';

import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { CrossoverFacts } from './CrossoverFacts';
import { CrossoverSettings } from './CrossoverSettings';
import { CrossoverView } from './CrossoverView';
import { useCrossoverTable } from './useCrossoverTable';

import type { CrossoverMeta } from '@/data';

export function CrossoverPage({
  meta,
  onChange,
  frame,
}: ReportPageProps<CrossoverMeta>) {
  const { t } = useTranslation();
  const table = useCrossoverTable(meta);
  return (
    <ReportLayout
      frame={frame}
      period={{
        value: meta.timeFrame ?? { start: '', end: '', mode: 'full' },
        onChange: timeFrame => onChange({ timeFrame }),
      }}
      settings={<CrossoverSettings meta={meta} onChange={onChange} />}
      explanation={t(
        'Your savings keep growing with what you put away each month. Work is optional once what they pay covers what you spend. The period decides which months show how you save and spend.',
      )}
      table={table}
    >
      <CrossoverView meta={meta} size="page" />
      <CrossoverFacts meta={meta} />
    </ReportLayout>
  );
}
