import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { stuckCard } from '../internal/styles';
import { Amount } from '../primitives/Amount';
import { IconButton } from '../primitives/IconButton';
import { Text } from '../primitives/Text';
import { media, theme } from '../theme';

import { Toolbar } from './Toolbar';

type SelectionBarProps = {
  /** How many rows are picked. */
  count: number;
  /** What they add up to, in whole cents. */
  sum?: number;
  /** `Button`s and a `Menu` that work on all of them. */
  children: ReactNode;
  onClear: () => void;
  /** What it takes the place of, so the list below does not move. */
  place?: 'toolbar' | 'header';
};

const countClass = css({
  paddingLeft: theme.space[8],
  whiteSpace: 'nowrap',
});

// Its actions stay in reach while more rows are picked further down.
const stickyClass = css({
  [media.wide]: {
    position: 'sticky',
    zIndex: 4,
    top: '76px',
    borderRadius: theme.corner.card,
    background: theme.color.card,
  },
});
const headerClass = css({
  ...stuckCard,
  borderRadius: theme.corner.card,
  background: theme.color.card,
  boxShadow: theme.shadow.card,
  '& > *': { minHeight: '52px', marginBlock: 0 },
});
const actionsClass = css({
  display: 'flex',
  gap: theme.space[8],
  marginLeft: 'auto',
  [media.phone]: { order: 1, flex: '1 1 100%', flexWrap: 'wrap', margin: 0 },
});
const clearClass = css({ [media.phone]: { marginLeft: 'auto' } });

/** What you can do with the picked rows. It stands where the `Toolbar` or the `TableHeader` stood. */
export function SelectionBar({
  count,
  sum,
  children,
  onClear,
  place = 'toolbar',
}: SelectionBarProps) {
  const { t } = useTranslation();
  const bar = (
    <Toolbar label={t('Selection')}>
      <span className={countClass} role="status">
        <Text weight="medium">{t('{{count}} selected', { count })}</Text>
      </span>
      {sum !== undefined && <Amount value={sum} tone="dim" />}
      <div className={actionsClass}>{children}</div>
      <div className={clearClass}>
        <IconButton icon="close" label={t('Clear')} onPress={onClear} />
      </div>
    </Toolbar>
  );
  return (
    <div className={place === 'header' ? headerClass : stickyClass}>{bar}</div>
  );
}
