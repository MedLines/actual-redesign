import { useTranslation } from 'react-i18next';

import { SelectSetting } from '../../settings/SelectSetting';
import { SwitchSetting } from '../../settings/SwitchSetting';

import { DivisorFilters } from './DivisorFilters';
import {
  conditionsOfSubject,
  readSubject,
  type SummarySubject,
} from './summarySubject';
import { useSubjectNames } from './useSubjectNames';

import type { SummaryContent, SummaryMeta } from '@/data';

type SummarySettingsProps = {
  meta: SummaryMeta;
  onChange: (changes: Partial<SummaryMeta>) => void;
};

function contentOf(type: SummaryContent['type']): SummaryContent {
  return type === 'percentage'
    ? {
        type,
        divisorConditions: conditionsOfSubject('income'),
        divisorConditionsOp: 'and',
      }
    : { type };
}

/** What is added up, and how it is shown. */
export function SummarySettings({ meta, onChange }: SummarySettingsProps) {
  const { t } = useTranslation();
  const { groups } = useSubjectNames();
  const { content = { type: 'sum' } } = meta;
  const { subject, own } = readSubject(meta.conditions, meta.conditionsOp);
  return (
    <>
      <SelectSetting
        label={t('Show as')}
        value={content.type}
        options={[
          { id: 'avgPerDay', label: t('A usual day') },
          { id: 'sum', label: t('Sum') },
          { id: 'avgPerMonth', label: t('Average per month') },
          { id: 'avgPerYear', label: t('Average per year') },
          { id: 'avgPerTransact', label: t('Average per transaction') },
          { id: 'percentage', label: t('Percentage') },
        ]}
        onChange={type => onChange({ content: contentOf(type) })}
      />
      <SelectSetting<SummarySubject>
        label={t('For')}
        value={subject}
        groups={groups}
        onChange={next =>
          onChange({
            conditions: [...conditionsOfSubject(next), ...own],
            conditionsOp: 'and',
          })
        }
      />
      {content.type === 'percentage' && (
        <>
          <SelectSetting<SummarySubject>
            label={t('Out of')}
            value={
              readSubject(
                content.divisorConditions,
                content.divisorConditionsOp,
              ).subject
            }
            groups={groups}
            onChange={next =>
              onChange({
                content: {
                  ...content,
                  divisorConditions: [
                    ...conditionsOfSubject(next),
                    ...readSubject(
                      content.divisorConditions,
                      content.divisorConditionsOp,
                    ).own,
                  ],
                  divisorConditionsOp: 'and',
                },
              })
            }
          />
          <DivisorFilters
            content={content}
            onChange={next => onChange({ content: next })}
          />
          <SwitchSetting
            label={t('All time divisor')}
            isSelected={content.divisorAllTimeDateRange ?? false}
            onChange={divisorAllTimeDateRange =>
              onChange({ content: { ...content, divisorAllTimeDateRange } })
            }
          />
        </>
      )}
    </>
  );
}
