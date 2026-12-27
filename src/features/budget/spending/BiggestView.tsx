import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useCategoryDialogs } from '../shared/budgetDialogs';

import {
  biggestCategories,
  biggestThatFit,
  type CategorySpending,
} from './biggestCategories';
import { SpendingEmpty } from './SpendingEmpty';
import type { SpendingViewProps } from './SpendingViewProps';
import { useRoomForRows } from './useRoomForRows';
import { useShortAmount } from './useShortAmount';

import { AmountSummary, BarList, Text } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';
import { formatMonth, previousMonth } from '@/lib/months';

const ROW_HEIGHT = 28;

const roomClass = css({ position: 'relative', flex: 1, minHeight: '206px' });
const fillClass = css({ position: 'absolute', inset: 0, display: 'flex' });

function growthOf({ spent, before }: CategorySpending) {
  return spent - before;
}

/** Where the most money goes, next to the month before. */
export function BiggestView({ spending }: SpendingViewProps) {
  const { t } = useTranslation();
  const short = useShortAmount();
  const pictureOf = useCategoryPicture();
  const { openTransactions } = useCategoryDialogs();
  const [roomRef, room] = useRoomForRows(ROW_HEIGHT, 9);

  const { month, isCurrentMonth, spent } = spending;
  const monthName = formatMonth(month, 'MMMM');
  const monthBefore = previousMonth(month);
  const { categories, comparedUntilDay } = biggestCategories(spending);
  const [biggest] = categories;

  if (!biggest) {
    return (
      <>
        <AmountSummary
          title={t('Most goes to')}
          value={t('Nothing yet')}
          detail={t('Nothing spent in {{month}} yet', { month: monthName })}
        />
        <SpendingEmpty>
          {t('Your biggest categories show up here.')}
        </SpendingEmpty>
      </>
    );
  }

  const isCompared = comparedUntilDay !== null;
  const grewMost = categories.reduce((most, category) =>
    growthOf(category) > growthOf(most) ? category : most,
  );
  const detail = () => {
    if (isCompared && growthOf(grewMost) > 0) {
      return t('{{name}} grew most, up {{amount}}', {
        name: grewMost.name,
        amount: short(growthOf(grewMost)),
      });
    }
    if (categories.length === 1) return t('The only thing you spent on');
    return t('{{share}}% of {{amount}}', {
      share: Math.round((biggest.spent / Math.max(1, spent)) * 100),
      amount: short(spent),
    });
  };
  const change = (category: CategorySpending) =>
    growthOf(category) === 0
      ? t('Same')
      : short(growthOf(category), { sign: 'always' });
  const markerText = () =>
    isCurrentMonth
      ? t('{{month}} 1 to {{day}}', {
          month: formatMonth(monthBefore, 'MMM'),
          day: comparedUntilDay,
        })
      : formatMonth(monthBefore, 'MMMM');

  return (
    <>
      <AmountSummary
        title={t('Most goes to')}
        value={biggest.name}
        aside={<Text tone="mid">{short(biggest.spent)}</Text>}
        detail={detail()}
      />
      <div ref={roomRef} className={roomClass}>
        <div className={fillClass}>
          <BarList
            label={t('The biggest categories')}
            kind="compare"
            legend={
              isCompared
                ? {
                    value: monthName,
                    marker: markerText(),
                    end: t('Change'),
                  }
                : undefined
            }
            items={biggestThatFit(
              categories,
              Math.max(3, isCompared ? room - 1 : room),
            ).map(category => ({
              id: category.id,
              label: category.name,
              hue: pictureOf(category.id).hue,
              value: category.spent,
              marker: isCompared ? category.before : undefined,
              end: isCompared ? change(category) : undefined,
            }))}
            onSelect={categoryId => openTransactions({ month, categoryId })}
          />
        </div>
      </div>
    </>
  );
}
