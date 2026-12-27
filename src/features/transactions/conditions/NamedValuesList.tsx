import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useValueOptions } from './useValueOptions';
import type { ValueFieldProps } from './valueFieldTypes';

import { Checkbox, SearchField, Stack, Text, theme } from '@/design-system';

const SEARCH_FROM = 8;
const listClass = css({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  columnGap: theme.space[16],
  maxHeight: 264,
  overflowY: 'auto',
});

/** Ticks several payees, accounts, categories or groups for "is one of". */
export function NamedValuesList({
  label,
  condition: { field, value },
  error,
  onChange,
}: ValueFieldProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const options = useValueOptions(field).flatMap(group => group.options);
  const pickedIds = Array.isArray(value) ? value : [];
  const found = options.filter(option =>
    option.label.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const pick = (id: string, isPicked: boolean) =>
    onChange(
      isPicked ? [...pickedIds, id] : pickedIds.filter(one => one !== id),
    );
  return (
    <Stack gap={8}>
      {options.length > SEARCH_FROM && (
        <SearchField
          label={t('Search')}
          look="card"
          value={search}
          onChange={setSearch}
        />
      )}
      <div role="group" aria-label={label} className={listClass}>
        {found.map(({ id, label: name }) => (
          <Checkbox
            key={id}
            isSelected={pickedIds.includes(id)}
            onChange={isPicked => pick(id, isPicked)}
          >
            <Text wrap="truncate">{name}</Text>
          </Checkbox>
        ))}
      </div>
      {found.length === 0 && <Text tone="dim">{t('Nothing found')}</Text>}
      {error !== undefined && (
        <Text tone="negative" size="small">
          {error}
        </Text>
      )}
    </Stack>
  );
}
