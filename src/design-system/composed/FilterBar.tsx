import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { FilterChip } from '../primitives/FilterChip';
import { Segmented } from '../primitives/Segmented';
import { TextLink } from '../primitives/TextLink';
import { theme } from '../theme';

type FilterBarProps = {
  filters: readonly { id: string; label: string }[];
  /** Whether a thing has to match all of them or one. Asked from two filters on. */
  match: 'and' | 'or';
  surface?: 'card' | 'page';
  onMatchChange: (match: 'and' | 'or') => void;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  /** At the end: saving the filters. */
  actions?: ReactNode;
};

const barClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.space[8],
});

/** The filters that are on, under the tools of a list. */
export function FilterBar({
  filters,
  match,
  surface,
  onMatchChange,
  onEdit,
  onRemove,
  onClear,
  actions,
}: FilterBarProps) {
  const { t } = useTranslation();
  if (filters.length === 0) return null;
  return (
    <div role="group" aria-label={t('Filters')} className={barClass}>
      {filters.length > 1 && (
        <Segmented
          label={t('Match')}
          value={match}
          surface={surface}
          choices={[
            { id: 'and', label: t('All') },
            { id: 'or', label: t('Any') },
          ]}
          onChange={onMatchChange}
        />
      )}
      {filters.map(filter => (
        <FilterChip
          key={filter.id}
          surface={surface}
          onEdit={() => onEdit(filter.id)}
          onRemove={() => onRemove(filter.id)}
        >
          {filter.label}
        </FilterChip>
      ))}
      <TextLink size="small" onPress={onClear}>
        {t('Clear')}
      </TextLink>
      {actions}
    </div>
  );
}
