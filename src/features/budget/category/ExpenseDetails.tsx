import { useTranslation } from 'react-i18next';

import { RolloverCheckbox } from '../dialogs/RolloverCheckbox';
import { fundsOf, isOverspent, shareLeft } from '../shared/budgetMonth';
import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import { BalanceAction } from './BalanceAction';
import { CategoryNotes } from './CategoryNotes';
import { CategoryTransactions } from './CategoryTransactions';
import { FillFieldMenu } from './FillFieldMenu';

import {
  type BudgetType,
  type ExpenseCategoryMonth,
  useIsReadOnly,
} from '@/data';
import {
  AmountSummary,
  CategoryBar,
  Facts,
  Inline,
  Stack,
  StepperField,
  Text,
  useFormat,
} from '@/design-system';
import { useCategoryPicture } from '@/features/shared';
import { formatMonth, previousMonth } from '@/lib/months';

const TEN_UNITS = 10_00;

type ExpenseDetailsProps = {
  category: ExpenseCategoryMonth;
  month: string;
  type: BudgetType;
  isPlanned: boolean;
};

/** What a category has, what it got and what it was spent on. */
export function ExpenseDetails({
  category,
  month,
  type,
  isPlanned,
}: ExpenseDetailsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { formatAmount } = useFormat();
  const { hue } = useCategoryPicture()(category.id);
  const { setAmount } = useBudgetAmounts(month);
  const { balance, budgeted, spent, carryover, goal } = category;

  const isOver = isOverspent(category, isPlanned);
  const isUnplanned = balance < 0 && !isPlanned;
  const share = shareLeft(category, isPlanned);
  const balanceWord = () => {
    if (isOver) return t('over');
    if (isUnplanned) return null;
    return goal ? t('saved') : t('left');
  };
  const shareText = () => {
    if (isOver) return t('Overspent');
    if (isUnplanned) return t('Nothing is budgeted yet');
    const percent = Math.round(share * 100);
    return goal
      ? t('{{percent}}% saved', { percent })
      : t('{{percent}}% left', { percent });
  };
  const whole = isOver ? 0 - spent : fundsOf(category);

  return (
    <>
      <AmountSummary
        title={t('Balance')}
        isTitleShown={false}
        value={balance}
        tone={isPlanned ? 'negative' : 'plain'}
        aside={<Text>{balanceWord()}</Text>}
        end={
          type === 'envelope' &&
          !isReadOnly && <BalanceAction category={category} month={month} />
        }
      />
      <Stack gap={4}>
        <CategoryBar size="large" hue={hue} share={share} />
        <Inline justify="between">
          <Text size="small" tone="mid" weight="medium">
            {shareText()}
          </Text>
          {!isUnplanned && (
            <Text size="small" tone="mid" weight="medium">
              {t('of {{amount}}', { amount: formatAmount(whole) })}
            </Text>
          )}
        </Inline>
      </Stack>
      {!isReadOnly && (
        <StepperField
          label={t('Budgeted')}
          value={budgeted}
          step={TEN_UNITS}
          onChange={amount => void setAmount(category, amount)}
          end={<FillFieldMenu category={category} month={month} type={type} />}
        />
      )}
      <Facts
        facts={[
          {
            id: 'carried',
            label: t('From {{month}}', {
              month: formatMonth(previousMonth(month), 'MMM'),
            }),
            value: balance - budgeted - spent,
          },
          ...(isReadOnly
            ? [{ id: 'budgeted', label: t('Budgeted'), value: budgeted }]
            : []),
          { id: 'spent', label: t('Spent'), value: 0 - spent },
        ]}
      />
      {(isOver || carryover || type === 'tracking') && (
        <RolloverCheckbox category={category} month={month} />
      )}
      <CategoryTransactions category={category} month={month} />
      <CategoryNotes categoryId={category.id} month={month} />
    </>
  );
}
