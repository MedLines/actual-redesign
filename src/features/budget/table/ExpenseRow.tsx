import { useTranslation } from 'react-i18next';

import { isOverspent, shareLeft } from '../shared/budgetMonth';
import { useOpenCategory } from '../shared/useOpenCategory';
import { useShareWords } from '../shared/useShareWords';

import { BalanceCell } from './BalanceCell';
import { monthCells } from './budgetColumns';
import { BudgetedCell } from './BudgetedCell';
import { CategoryName } from './CategoryName';
import { SpentCell } from './SpentCell';

import type { BudgetType, ExpenseCategoryMonth } from '@/data';
import { CategoryBar, CategoryIcon, TableRow } from '@/design-system';
import { NoteButton } from '@/features/notes';
import { useCategoryPicture } from '@/features/shared';
import { formatMonth } from '@/lib/months';

type ExpenseRowProps = {
  category: ExpenseCategoryMonth;
  isDimmed: boolean;
  type: BudgetType;
  /** The month a note for one month is about. */
  noteMonth: string;
  /** The same category in each month that shows. */
  months: readonly {
    month: string;
    category: ExpenseCategoryMonth;
    isPlanned: boolean;
  }[];
};

/** One category with its bar and its amounts. */
export function ExpenseRow({
  category,
  isDimmed,
  type,
  noteMonth,
  months,
}: ExpenseRowProps) {
  const { t } = useTranslation();
  const { hue, icon } = useCategoryPicture()(category.id);
  const { categoryId } = useOpenCategory();
  const wordsOf = useShareWords();
  const isRed = months.some(each => isOverspent(each.category, each.isPlanned));

  const isOnlyMonth = months.length === 1;
  const nameOf = (month: string, words: string) =>
    isOnlyMonth
      ? t('{{name}}, {{words}}', { name: category.name, words })
      : t('{{name}}, {{month}}, {{words}}', {
          name: category.name,
          month: formatMonth(month, 'MMMM'),
          words,
        });
  const note = (
    <NoteButton
      noteId={`${category.id}-${noteMonth}`}
      name={category.name}
      canAdd={isOnlyMonth}
    />
  );
  return (
    <TableRow
      isDimmed={isDimmed}
      isCurrent={categoryId === category.id}
      cells={{
        picture: (
          <CategoryIcon
            hue={isRed ? 'red' : hue}
            icon={icon}
            name={category.name}
          />
        ),
        name: <CategoryName category={category} note={!isOnlyMonth && note} />,
        ...monthCells(months, ({ month, category: inMonth, isPlanned }) => ({
          bar: (
            <CategoryBar
              hue={hue}
              share={shareLeft(inMonth, isPlanned)}
              label={nameOf(month, wordsOf(inMonth, isPlanned))}
              tip={wordsOf(inMonth, isPlanned)}
            />
          ),
          budgeted: (
            <BudgetedCell
              category={inMonth}
              month={month}
              hasFill={!isOnlyMonth}
              note={isOnlyMonth && note}
            />
          ),
          spent: (
            <SpentCell
              category={category}
              month={month}
              amount={0 - inMonth.spent}
              kind="spent"
            />
          ),
          balance: (
            <BalanceCell
              category={inMonth}
              month={month}
              type={type}
              isPlanned={isPlanned}
            />
          ),
        })),
      }}
    />
  );
}
