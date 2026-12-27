import { useOpenCategory } from '../shared/useOpenCategory';

import { hasBudgetedIncome, monthCells } from './budgetColumns';
import { BudgetedCell } from './BudgetedCell';
import { CategoryName } from './CategoryName';
import { SpentCell } from './SpentCell';

import type { BudgetType, IncomeCategoryMonth } from '@/data';
import { CategoryIcon, TableRow } from '@/design-system';
import { NoteButton } from '@/features/notes';

type IncomeRowProps = {
  category: IncomeCategoryMonth;
  isDimmed: boolean;
  type: BudgetType;
  /** The month a note for one month is about. */
  noteMonth: string;
  months: readonly { month: string; category: IncomeCategoryMonth }[];
};

/** One income category with what it received. */
export function IncomeRow({
  category,
  isDimmed,
  type,
  noteMonth,
  months,
}: IncomeRowProps) {
  const { categoryId } = useOpenCategory();
  const isOnlyMonth = months.length === 1;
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
        picture: <CategoryIcon hue="gray" icon="arrow-down-left" />,
        name: <CategoryName category={category} note={!isOnlyMonth && note} />,
        ...monthCells(months, ({ month, category: inMonth }) => ({
          budgeted: !hasBudgetedIncome(type) ? (
            isOnlyMonth && note
          ) : (
            <BudgetedCell
              category={inMonth}
              month={month}
              hasFill={!isOnlyMonth}
              note={isOnlyMonth && note}
            />
          ),
          balance: (
            <SpentCell
              category={category}
              month={month}
              amount={inMonth.received}
              kind="received"
            />
          ),
        })),
      }}
    />
  );
}
