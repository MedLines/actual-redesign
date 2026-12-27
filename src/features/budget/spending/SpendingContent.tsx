import { css } from '@emotion/css';

import { BiggestView } from './BiggestView';
import { DaysView } from './DaysView';
import { MonthsView } from './MonthsView';
import { SoFarView } from './SoFarView';
import { useMonthSpending } from './useMonthSpending';
import { spendingViews, useSpendingView } from './useSpendingView';

import type { BudgetMonth } from '@/data';
import { media, Skeleton, Switched, theme } from '@/design-system';

const views = {
  'so-far': SoFarView,
  days: DaysView,
  biggest: BiggestView,
  months: MonthsView,
};

const columnClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: theme.space[16],
  minHeight: '302px',
  [media.phone]: { minHeight: '360px' },
});

/** The chosen view of what was spent in a month. */
export function SpendingContent({ budget }: { budget: BudgetMonth }) {
  const [view] = useSpendingView();
  const spending = useMonthSpending(budget);
  const Shown = views[view];
  return (
    <div className={columnClass}>
      {!spending && <Skeleton shape="block" width="long" />}
      {spending && (
        <Switched id={view} order={spendingViews.indexOf(view)}>
          <Shown spending={spending} budget={budget} />
        </Switched>
      )}
    </div>
  );
}
