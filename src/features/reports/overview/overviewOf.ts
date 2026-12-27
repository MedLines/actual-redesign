import type { CategoryGroup, CustomReportResult } from '@/data';
import { sum } from '@/lib/money';

type SpentCategory = { id: string | null; name: string | null; spent: number };

export type SpentGroup = {
  id: string | null;
  /** `null` for what has no category. */
  name: string | null;
  spent: number;
  /** The largest first. */
  categories: SpentCategory[];
};

export type OverviewMonth = {
  month: string;
  income: number;
  /** Positive when money went out. */
  spent: number;
};

export type OverviewFigures = {
  months: OverviewMonth[];
  /** The months since the first transaction, for what is usual in a month. */
  monthCount: number;
  income: number;
  spent: number;
  groups: SpentGroup[];
};

/** Splits what moved in the budget into income and spending, by month and by category. */
export function overviewOf(
  { rows, intervals }: CustomReportResult,
  groups: readonly CategoryGroup[],
  earliestMonth: string | null = null,
): OverviewFigures {
  const incomeIds = new Set(
    groups
      .filter(group => group.is_income)
      .flatMap(({ categories }) => categories.map(({ id }) => id)),
  );
  const incomeRows = rows.filter(({ id }) => incomeIds.has(id));
  const spentRows = rows.filter(
    ({ id, kind }) =>
      !incomeIds.has(id) && (kind === 'category' || kind === 'uncategorized'),
  );
  const months = intervals.map(({ interval }, index): OverviewMonth => ({
    month: interval,
    income: sum(incomeRows.map(row => row.intervals[index]?.net ?? 0)),
    spent: -sum(spentRows.map(row => row.intervals[index]?.net ?? 0)),
  }));

  const spentOf = new Map(spentRows.map(row => [row.id, -row.net]));
  const inGroups = groups.flatMap((group): SpentGroup[] => {
    const categories = group.categories
      .map(({ id, name }) => ({ id, name, spent: spentOf.get(id) ?? 0 }))
      .filter(({ spent }) => spent !== 0)
      .toSorted((a, b) => b.spent - a.spent);
    return categories.length === 0
      ? []
      : [
          {
            id: group.id,
            name: group.name,
            spent: sum(categories.map(({ spent }) => spent)),
            categories,
          },
        ];
  });
  const withoutCategory = spentOf.get('uncategorized') ?? 0;
  if (withoutCategory !== 0) {
    inGroups.push({
      id: null,
      name: null,
      spent: withoutCategory,
      categories: [{ id: null, name: null, spent: withoutCategory }],
    });
  }
  const lived = months.filter(
    ({ month }) => earliestMonth === null || month >= earliestMonth,
  );
  return {
    months,
    monthCount: Math.max(1, lived.length),
    income: sum(months.map(({ income }) => income)),
    spent: sum(months.map(({ spent }) => spent)),
    groups: inGroups,
  };
}
