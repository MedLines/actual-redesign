import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { Icon, type IconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { PlainButton } from '../primitives/PlainButton';
import { media, theme } from '../theme';

const { color, corner, shadow, size, space, text, weight } = theme;

export type TabBarItem = {
  id: string;
  label: string;
  icon: IconName;
  href: string;
};

type TabBarProps = {
  /** Four pages. The button to add a transaction stands in the middle. */
  items: readonly TabBarItem[];
  currentId: string | null;
  /** Without it there is no button in the middle. */
  onAdd?: () => void;
};

const barClass = css({
  display: 'none',
  [media.phone]: {
    position: 'fixed',
    zIndex: 20,
    insetInline: 0,
    bottom: 0,
    display: 'grid',
    gridAutoFlow: 'column',
    gridAutoColumns: 'minmax(0, 1fr)',
    alignItems: 'center',
    height: size.tabBar,
    padding: `0 ${space[8]} max(${space[24]}, env(safe-area-inset-bottom))`,
    borderRadius: `${corner.tabBar} ${corner.tabBar} 0 0`,
    background: color.tabBar,
    boxShadow: shadow.tabBar,
  },
});
const itemClass = css({
  display: 'grid',
  flex: 1,
  justifyItems: 'center',
  gap: space[4],
  minHeight: '52px',
  alignContent: 'center',
  color: color.inkDim,
  fontSize: text.small,
  fontWeight: weight.medium,
});
const currentClass = css({ '&&': { color: color.ink } });
const addClass = css({ display: 'grid', placeItems: 'center' });

/** The pages at the bottom of a phone. A wide window has the `Sidebar`. */
export function TabBar({ items, currentId, onAdd }: TabBarProps) {
  const { t } = useTranslation();
  const middle = Math.ceil(items.length / 2);
  const link = (item: TabBarItem) => (
    <PlainButton
      key={item.id}
      href={item.href}
      isFullWidth
      isCurrent={item.id === currentId}
    >
      <span
        className={`${itemClass} ${item.id === currentId ? currentClass : ''}`}
      >
        <Icon name={item.icon} size={23} />
        {item.label}
      </span>
    </PlainButton>
  );
  return (
    <nav className={barClass} aria-label={t('Pages')}>
      {items.slice(0, middle).map(link)}
      {onAdd && (
        <span className={addClass}>
          <IconButton
            icon="plus"
            label={t('Add transaction')}
            size="field"
            look="accent"
            hasTooltip={false}
            onPress={onAdd}
          />
        </span>
      )}
      {items.slice(middle).map(link)}
    </nav>
  );
}
