import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ReportContent } from '../../shared/ReportContent';
import type { ReportViewProps } from '../../shared/reportProps';

import { useYearsText } from './useYearsText';

import { type MonteCarloMeta, useMonteCarlo } from '@/data';
import { AmountSummary, Facts, OutcomeChart, useFormat } from '@/design-system';

const factsClass = css({ marginTop: 'auto' });

/** One tick stands for one in a hundred futures. */
const TICKS = 100;

/** In how many futures the savings outlast the years they have to pay for. */
export function MonteCarloView({ meta }: ReportViewProps<MonteCarloMeta>) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const query = useMonteCarlo(meta);
  const years = query.data?.years ?? 0;
  const yearsText = useYearsText(years);
  return (
    <ReportContent
      query={query}
      isEmpty={({ annualWithdrawal }) => annualWithdrawal === 0}
      emptyText={t('Needs a full month of spending.')}
    >
      {({ runs, successRate, badLuck, middle, goodLuck }) => {
        const lasting = Math.round(successRate * TICKS);
        const shown = Array.from(
          { length: TICKS },
          (_, index) => runs[Math.floor((index / TICKS) * runs.length)],
        );
        return (
          <>
            <AmountSummary
              title={t('Will it last?')}
              isTitleShown={false}
              value={String(lasting)}
              unit={t('of {{total}}', { total: TICKS })}
              detail={t('futures still have money after {{count}} years', {
                count: years,
                defaultValue_one:
                  'futures still have money after {{count}} year',
              })}
            />
            <OutcomeChart
              label={t(
                '{{lasting}} of {{total}} futures still have money at the end',
                { lasting, total: TICKS },
              )}
              outcomes={shown.map((run, index) => ({
                id: String(index),
                isGood: index < lasting,
                label:
                  run && run.yearsLasted >= years
                    ? t('Still {{amount}} left', {
                        amount: formatAmount(run.savingsLeft, {
                          fraction: 'hide',
                        }),
                      })
                    : t('Runs out after {{years}}', {
                        years: yearsText(run?.yearsLasted ?? 0),
                      }),
              }))}
            />
            <div className={factsClass}>
              <Facts
                facts={[
                  {
                    id: 'bad',
                    label: t('Bad luck'),
                    value: yearsText(badLuck.yearsLasted),
                  },
                  {
                    id: 'middle',
                    label: t('Middle'),
                    value: yearsText(middle.yearsLasted),
                  },
                  {
                    id: 'good',
                    label: t('Good luck'),
                    value: yearsText(goodLuck.yearsLasted),
                  },
                ]}
              />
            </div>
          </>
        );
      }}
    </ReportContent>
  );
}
