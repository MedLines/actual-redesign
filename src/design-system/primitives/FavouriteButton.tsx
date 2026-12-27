import { ToggleButton } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { touchTarget } from '../internal/styles';
import { motion } from '../motion';
import { media, theme } from '../theme';

import { Icon } from './Icon';

type FavouriteButtonProps = {
  /** The name of the payee. */
  name: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

const starClass = css({
  ...touchTarget('-6px'),
  display: 'grid',
  flex: 'none',
  placeItems: 'center',
  width: '28px',
  height: '32px',
  borderRadius: theme.corner.small,
  color: theme.color.inkFaint,
  cursor: 'pointer',
  ...motion.press,
  '&[data-selected]': {
    color: theme.color.favourite,
    '& svg': { fill: 'currentColor' },
  },
  [media.hover]: {
    '&:not([data-selected], [data-hovered], [data-focus-visible])': {
      opacity: 0,
    },
    '[role="row"]:hover &': { opacity: 1 },
  },
});

/** Keeps a payee at the top of the list. In a table the empty star shows when you point at the row. */
export function FavouriteButton({
  name,
  isSelected,
  onChange,
}: FavouriteButtonProps) {
  const { t } = useTranslation();
  return (
    <ToggleButton
      className={starClass}
      aria-label={t('Favourite {{name}}', { name })}
      isSelected={isSelected}
      onChange={onChange}
    >
      <Icon name="star" size={16} />
    </ToggleButton>
  );
}
