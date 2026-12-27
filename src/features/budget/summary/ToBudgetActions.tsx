import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { budgetDialogs } from '../shared/budgetDialogs';

import { type EnvelopeBudgetMonth, useIsReadOnly } from '@/data';
import { Button, Icon, Inline, Text, theme, useIsRoomy } from '@/design-system';
import { useDialog } from '@/navigation';

type ToBudgetActionsProps = {
  budget: EnvelopeBudgetMonth;
  /** Short words, for beside the amount on a phone. */
  isShort?: boolean;
  /** Another button beside it. */
  children?: ReactNode;
};

// Equal halves, until the words of the second need more than half.
const pairClass = css({
  display: 'grid',
  gridTemplateColumns: '1fr minmax(max-content, 1fr)',
  gap: theme.space[8],
});
// As high as the buttons, so nothing below moves when they go.
const doneClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  minHeight: theme.size.control,
});

/** Gives out what is left, or takes back what is too much. */
export function ToBudgetActions({
  budget: { month, toBudget, totalBudgeted },
  isShort = false,
  children,
}: ToBudgetActionsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const assign = useDialog(budgetDialogs.assign);
  const takeBack = useDialog(budgetDialogs.takeBack);
  const hasShortWords = !useIsRoomy() || isShort;

  if (toBudget === 0) {
    return (
      <div className={doneClass}>
        <Icon name="check" size={16} />
        <Text tone="mid">
          {totalBudgeted === 0 ? t('Nothing to assign') : t('All assigned')}
        </Text>
      </div>
    );
  }
  if (isReadOnly) return null;
  if (toBudget < 0) {
    return (
      <Inline>
        <Button
          variant="main"
          isFullWidth={!isShort}
          onPress={() => takeBack.open(month)}
        >
          {hasShortWords ? t('Take back') : t('Take back from a category')}
        </Button>
      </Inline>
    );
  }
  const assignButton = (
    <Button
      variant="main"
      isFullWidth={children !== undefined}
      onPress={() => assign.open(month)}
    >
      {hasShortWords ? t('Assign') : t('Assign to a category')}
    </Button>
  );
  if (children && hasShortWords) {
    return (
      <div className={pairClass}>
        {assignButton}
        {children}
      </div>
    );
  }
  return (
    <Inline layout={children ? 'equal' : 'line'}>
      {assignButton}
      {children}
    </Inline>
  );
}
