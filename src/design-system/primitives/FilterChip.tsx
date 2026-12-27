import { Button } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { truncate } from '../internal/styles';
import { media, theme } from '../theme';

import { Icon } from './Icon';

const { color, corner, shadow, size, space, text, weight } = theme;

type FilterChipProps = {
  /** The condition in words, `Category is Groceries`. */
  children: string;
  /** What it stands on. */
  surface?: 'card' | 'page';
  onEdit: () => void;
  onRemove: () => void;
};

const chipClass = css({
  display: 'inline-flex',
  alignItems: 'center',
  minWidth: 0,
  maxWidth: '100%',
  height: size.controlSmall,
  borderRadius: corner.full,
  fontSize: text.small,
  fontWeight: weight.medium,
  letterSpacing: 'normal',
});
const surfaces = {
  card: css({ background: color.fill }),
  page: css({ background: color.card, boxShadow: shadow.card }),
};
const editClass = css({
  ...truncate,
  maxWidth: '280px',
  height: '100%',
  padding: `0 ${space[4]} 0 ${space[16]}`,
  borderRadius: corner.full,
  cursor: 'pointer',
  [media.phone]: { maxWidth: '46vw' },
});
const removeClass = css({
  display: 'grid',
  flex: 'none',
  placeItems: 'center',
  width: '32px',
  height: '100%',
  borderRadius: corner.full,
  color: color.inkDim,
  cursor: 'pointer',
  '&[data-hovered]': { color: color.ink },
});

/** A filter that is on. Press the words to change it, the cross to take it away. */
export function FilterChip({
  children,
  surface = 'card',
  onEdit,
  onRemove,
}: FilterChipProps) {
  const { t } = useTranslation();
  return (
    <span className={`${chipClass} ${surfaces[surface]}`}>
      <Button className={editClass} onPress={onEdit}>
        {children}
      </Button>
      <Button
        className={removeClass}
        aria-label={t('Remove filter {{name}}', { name: children })}
        onPress={onRemove}
      >
        <Icon name="close" size={14} />
      </Button>
    </span>
  );
}
