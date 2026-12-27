import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { MonthsTable } from './MonthsTable';
import type { OverviewMonth } from './overviewOf';

import type { FilterConditions } from '@/data';
import { Card, theme } from '@/design-system';

/** More months than this stand in two columns. */
const MONTHS_IN_ONE_COLUMN = 6;

const columnsClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
  gap: `0 ${theme.space[24]}`,
});

type MonthsCardProps = {
  months: readonly OverviewMonth[];
  filters: FilterConditions;
};

/** What was spent out of what came in, month by month. */
export function MonthsCard({ months, filters }: MonthsCardProps) {
  const { t } = useTranslation();
  const half = Math.ceil(months.length / 2);
  const parts =
    months.length > MONTHS_IN_ONE_COLUMN
      ? [months.slice(0, half), months.slice(half)]
      : [months];
  return (
    <Card>
      <div className={parts.length > 1 ? columnsClass : undefined}>
        {parts.map((part, index) => (
          <MonthsTable
            key={part[0]?.month}
            title={index === 0 ? t('Each month') : ''}
            months={part}
            filters={filters}
            isShort={parts.length > 1}
          />
        ))}
      </div>
    </Card>
  );
}
