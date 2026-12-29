import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { AppliedFilters } from '../conditions/AppliedFilters';
import { SavedFilterActions } from '../conditions/SavedFilterActions';
import { SavedFilterButtons } from '../conditions/SavedFilterButtons';
import type { ListState } from '../page/useListState';

import { usePeriodText } from './usePeriodText';

import { useFilters } from '@/data';
import { Amount, FilterChip, Inline, Text, theme } from '@/design-system';

type RegisterFiltersProps = {
  list: ListState;
  count: number;
  total: number;
  surface?: 'card' | 'page';
};

const rowClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[8],
  marginBottom: theme.space[8],
});
const onCardClass = css({ padding: `0 ${theme.space[20]}` });

/** What the list is narrowed down to, and what that adds up to. */
export function RegisterFilters({
  list,
  count,
  total,
  surface = 'card',
}: RegisterFiltersProps) {
  const { t } = useTranslation();
  const periodText = usePeriodText();
  const { period, onlyIds } = list;
  const { data: saved = [] } = useFilters();
  if (!list.isNarrowed) {
    if (saved.length === 0) return null;
    return (
      <div className={`${rowClass} ${surface === 'card' ? onCardClass : ''}`}>
        <Inline gap={8} layout="wrap">
          <SavedFilterButtons onPick={list.applySaved} />
        </Inline>
      </div>
    );
  }
  return (
    <div className={`${rowClass} ${surface === 'card' ? onCardClass : ''}`}>
      <Inline gap={8} layout="wrap">
        {onlyIds && (
          <FilterChip
            surface={surface}
            onEdit={list.showAll}
            onRemove={list.showAll}
          >
            {t('Only the picked ones')}
          </FilterChip>
        )}
        {period && (
          <FilterChip
            surface={surface}
            onEdit={list.clearPeriod}
            onRemove={list.clearPeriod}
          >
            {periodText(period)}
          </FilterChip>
        )}
        <AppliedFilters
          surface={surface}
          value={list.filters}
          onChange={list.setFilters}
          actions={
            <SavedFilterActions
              value={list.filters}
              onChange={list.setFilters}
              savedId={list.savedId}
              onSavedIdChange={list.setSavedId}
            />
          }
        />
      </Inline>
      <span role="status">
        <Inline gap={8}>
          <Text size="small" tone="soft">
            {t('{{count}} transactions', {
              count,
              defaultValue_one: '{{count}} transaction',
            })}
          </Text>
          <Amount value={total} size="small" />
        </Inline>
      </span>
    </div>
  );
}
