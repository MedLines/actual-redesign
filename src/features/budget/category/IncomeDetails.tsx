import { useTranslation } from 'react-i18next';

import { useBudgetAmounts } from '../shared/useBudgetAmounts';

import { CategoryNotes } from './CategoryNotes';
import { CategoryTransactions } from './CategoryTransactions';
import { FillFieldMenu } from './FillFieldMenu';
import { useIncomeFacts } from './useIncomeFacts';

import {
  type BudgetType,
  type IncomeCategoryMonth,
  useIsReadOnly,
} from '@/data';
import {
  AmountSummary,
  Checkbox,
  Facts,
  StepperField,
  Text,
} from '@/design-system';

const HUNDRED_UNITS = 100_00;

type IncomeDetailsProps = {
  category: IncomeCategoryMonth;
  month: string;
  type: BudgetType;
};

/** What an income category received, and what is done with it. */
export function IncomeDetails({ category, month, type }: IncomeDetailsProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { setAmount, setAutoHold } = useBudgetAmounts(month);
  const facts = useIncomeFacts(category.id, month);
  return (
    <>
      <AmountSummary
        title={t('Received')}
        isTitleShown={false}
        value={category.received}
        aside={<Text>{t('received')}</Text>}
      />
      {type === 'tracking' && !isReadOnly && (
        <StepperField
          label={t('Budgeted')}
          value={category.budgeted}
          step={HUNDRED_UNITS}
          onChange={amount => void setAmount(category, amount)}
          end={<FillFieldMenu category={category} month={month} type={type} />}
        />
      )}
      <Facts
        facts={
          type === 'tracking' && isReadOnly
            ? [
                {
                  id: 'budgeted',
                  label: t('Budgeted'),
                  value: category.budgeted,
                },
                ...facts,
              ]
            : facts
        }
      />
      {type === 'envelope' && isReadOnly && category.carryover && (
        <Text tone="mid">{t('This income is held for next month')}</Text>
      )}
      {type === 'envelope' && !isReadOnly && (
        <Checkbox
          isSelected={category.carryover}
          onChange={isOn => void setAutoHold(category, isOn)}
        >
          {t('Hold this income for next month')}
        </Checkbox>
      )}
      <CategoryTransactions category={category} month={month} />
      <CategoryNotes categoryId={category.id} month={month} />
    </>
  );
}
