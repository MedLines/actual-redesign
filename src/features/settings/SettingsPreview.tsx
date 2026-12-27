import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { PreviewCategory } from './PreviewCategory';

import { useBudgetMonth, useDates } from '@/data';
import {
  AmountSummary,
  Card,
  CardHeader,
  Facts,
  media,
  theme,
} from '@/design-system';
import { hasPlan } from '@/features/budget';
import { monthOf } from '@/lib/months';

const contentClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: theme.space[12],
});
/**
 * As many whole rows as the card has room for, which share the height. The
 * others would start a second column, which is out of sight.
 */
const rowsClass = css({
  display: 'flex',
  flexFlow: 'column wrap',
  height: '340px',
  overflow: 'hidden',
  '& > *': { flex: '1 0 34px', width: '100%', maxHeight: '40px' },
  [media.beside]: { flex: 1, height: 0 },
});

/** The budget of this month, to see what a setting does. */
export function SettingsPreview() {
  const { t, i18n } = useTranslation();
  const { today, format, firstDayOfWeek } = useDates();
  const { data: month } = useBudgetMonth(monthOf(today));
  if (!month) return null;

  const categories = month.categoryGroups.flatMap(group =>
    group.is_income || group.hidden
      ? []
      : group.categories.filter(({ hidden }) => !hidden),
  );
  // January 4, 1970 was a Sunday.
  const weekStart = new Date(Date.UTC(1970, 0, 4 + firstDayOfWeek));
  const weekday = new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    timeZone: 'UTC',
  });
  return (
    <Card label={t('Preview')} isStretched>
      <CardHeader look="plain" title={t('Preview')} />
      <div className={contentClass}>
        {month.type === 'envelope' ? (
          <AmountSummary
            title={t('To Budget')}
            value={month.toBudget}
            tone="negative"
          />
        ) : (
          <AmountSummary
            title={t('Saved')}
            value={month.savings}
            tone="negative"
          />
        )}
        <div className={rowsClass}>
          {categories.map(category => (
            <PreviewCategory
              key={category.id}
              category={category}
              isPlanned={hasPlan(month)}
            />
          ))}
        </div>
        <Facts
          facts={[
            { id: 'today', label: t('Today'), value: format(today) },
            {
              id: 'week',
              label: t('A week starts on'),
              value: weekday.format(weekStart),
            },
          ]}
        />
      </div>
    </Card>
  );
}
