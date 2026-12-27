import { useTranslation } from 'react-i18next';

import type { ReportTableData } from '../../shared/reportTable';

import { useYearsText } from './useYearsText';

import { type MonteCarloMeta, useMonteCarlo } from '@/data';
import { useIsPhone } from '@/design-system';

/** How many of a hundred futures each line does better than. */
const places = [95, 90, 75, 50, 25, 10, 5] as const;

export function useMonteCarloTable(
  meta: MonteCarloMeta,
): ReportTableData | undefined {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const { data: report } = useMonteCarlo(meta);
  const yearsText = useYearsText(report?.years ?? 0);
  if (!report || report.annualWithdrawal === 0) return undefined;
  const { runs } = report;
  return {
    label: t('How the futures end'),
    columns: [
      { id: 'future', label: t('Future') },
      { id: 'lasts', label: t('Money lasts') },
      { id: 'left', label: t('Left then') },
    ],
    rows: places.flatMap(place => {
      const run = runs[Math.floor((1 - place / 100) * (runs.length - 1))];
      return run
        ? [
            {
              id: String(place),
              cells: {
                future: { text: t('Better than {{place}} of 100', { place }) },
                lasts: {
                  text:
                    isPhone && run.yearsLasted >= report.years
                      ? t('{{years}}+ years', { years: report.years })
                      : yearsText(run.yearsLasted),
                },
                left: { amount: run.savingsLeft },
              },
            },
          ]
        : [];
    }),
  };
}
