import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { useOpenCategory } from '../shared/useOpenCategory';

import { Text, TextLink } from '@/design-system';

const cellClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  minWidth: 0,
});

/** Opens everything about the category. */
export function CategoryName({
  category: { id, name },
  note,
}: {
  category: { id: string; name: string };
  /** At the end, where several months share one note. */
  note?: ReactNode;
}) {
  const { open } = useOpenCategory();
  return (
    <div className={cellClass}>
      <TextLink look="plain" onPress={() => open(id)}>
        <Text tone="mid" wrap="truncate">
          {name}
        </Text>
      </TextLink>
      {note}
    </div>
  );
}
