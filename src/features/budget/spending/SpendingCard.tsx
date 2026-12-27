import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { SpendingContent } from './SpendingContent';
import { SpendingTabs } from './SpendingTabs';

import type { BudgetMonth } from '@/data';
import { Card, theme } from '@/design-system';

const cardClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: theme.space[16],
});

/** Where the money of a month goes, in four ways to look at it. */
export function SpendingCard({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  return (
    <Card isStretched label={t('Spending')}>
      <div className={cardClass}>
        <SpendingTabs />
        <SpendingContent budget={budget} />
      </div>
    </Card>
  );
}
