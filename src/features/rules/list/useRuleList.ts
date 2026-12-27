import { useTranslation } from 'react-i18next';

import { useRuleSummary } from '../text/useRuleSummary';

import { type RuleRowData, useRuleRows } from './useRuleRows';

import { type RuleStage, usePayeeRules } from '@/data';
import { useAddressState } from '@/navigation';

export type RuleGroup = {
  id: 'first' | 'then' | 'last' | 'schedules';
  title: string;
  /** What these rules are good for. */
  purpose: string;
  rows: RuleRowData[];
};

/** The rules that fit the search, in the order their groups run. */
export function useRuleList() {
  const { t } = useTranslation();
  const { data, isError, refetch } = useRuleRows();
  const summaryOf = useRuleSummary();
  const [search, setSearch] = useAddressState('search');
  const [payeeId, setPayeeId] = useAddressState('payee');
  const { data: payeeRules } = usePayeeRules(payeeId ?? '');
  const wanted = (search ?? '').trim().toLowerCase();
  const rulesOfPayee = new Set(payeeRules?.map(({ id }) => id));

  const visible = (data?.rows ?? [])
    .map(row => ({ ...row, searchText: summaryOf(row.rule).searchText }))
    .filter(
      ({ rule, searchText }) =>
        (payeeId === null || rulesOfPayee.has(rule.id)) &&
        searchText.includes(wanted),
    )
    .sort(
      (a, b) => b.count - a.count || a.searchText.localeCompare(b.searchText),
    );
  const inStage = (stage: RuleStage) =>
    visible.filter(row => row.scheduleId === null && row.rule.stage === stage);
  const groups: RuleGroup[] = [
    {
      id: 'first',
      title: t('First'),
      purpose: t('Tidy the names'),
      rows: inStage('pre'),
    },
    { id: 'then', title: t('Then'), purpose: t('Sort'), rows: inStage(null) },
    {
      id: 'last',
      title: t('Last'),
      purpose: t('Finish off'),
      rows: inStage('post'),
    },
    {
      id: 'schedules',
      title: t('From your schedules'),
      purpose: t('Link payments'),
      rows: visible.filter(({ scheduleId }) => scheduleId !== null),
    },
  ];

  return {
    data,
    groups: data && groups.filter(({ rows }) => rows.length > 0),
    /** The rule that was used most fills a whole bar. */
    highestCount: Math.max(1, ...(data?.rows ?? []).map(({ count }) => count)),
    search: search ?? '',
    setSearch: (text: string) => setSearch(text || null),
    payeeId,
    setPayeeId,
    isFiltered: wanted !== '' || payeeId !== null,
    isError,
    retry: refetch,
  };
}
