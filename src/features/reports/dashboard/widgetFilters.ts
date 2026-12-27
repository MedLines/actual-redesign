import { readLeftOut, withLeftOut } from '../custom/pickedCategories';
import { withoutAccountChoice } from '../kinds/balance-forecast/forecastAccounts';
import { readSubject } from '../kinds/summary/summarySubject';

import type { CustomReport, DashboardWidget, FilterConditions } from '@/data';

/** The filters that someone put on a card, without what the card is about. */
export function widgetFilters(
  { type, meta }: DashboardWidget,
  report: CustomReport | undefined,
): FilterConditions['conditions'] {
  if (type === 'custom-report') {
    if (!report) return [];
    // Without transfers is how a report starts, so that is not worth a word.
    const { own, categoryIds } = readLeftOut(report);
    return withLeftOut(
      { categoryIds, hasTransfers: true },
      { conditions: own, conditionsOp: report.conditionsOp },
    ).conditions;
  }
  if (!meta || !('conditions' in meta)) return [];
  const { conditions = [], conditionsOp } = meta;
  if (type === 'summary-card') return readSubject(conditions, conditionsOp).own;
  return type === 'balance-forecast-card'
    ? withoutAccountChoice(conditions)
    : conditions;
}
