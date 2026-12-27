import { css } from '@emotion/css';

import { theme, type Hue } from '../theme';

import { Icon, type IconName } from './Icon';

const pictureSizes = {
  22: 13,
  24: 14,
  26: 15,
  28: 15,
  30: 17,
  32: 17,
  38: 20,
  40: 20,
  56: 26,
} as const;

type CategoryIconProps = {
  hue: Hue;
  /** Without an icon it shows the first letter of the name. */
  icon?: IconName;
  name?: string;
  size?: keyof typeof pictureSizes;
  /** `solid` is for a notice, where it asks for attention. `outline` has not happened yet. */
  look?: 'wash' | 'solid' | 'outline';
};

const looks = {
  wash: css({ background: theme.hue.wash, color: theme.hue.text }),
  solid: css({
    background: theme.hue.base,
    color: theme.color.card,
    // What has no colour of its own is dark, or it would look switched off.
    '&[data-hue="gray"]': { background: theme.color.ink },
  }),
  outline: css({
    border: `1.5px solid ${theme.hue.base}`,
    color: theme.hue.text,
  }),
};
const circleClass = css({
  display: 'inline-grid',
  flex: 'none',
  placeItems: 'center',
  borderRadius: theme.corner.full,
  fontWeight: theme.weight.medium,
  lineHeight: 1,
  textTransform: 'uppercase',
});

/** The round picture of a category, a payee or an account. The name always stands beside it. */
export function CategoryIcon({
  hue,
  icon,
  name = '',
  size = 26,
  look = 'wash',
}: CategoryIconProps) {
  return (
    <span
      className={`${circleClass} ${looks[look]} ${css({
        width: size,
        height: size,
        fontSize: size >= 38 ? theme.text.title : theme.text.small,
      })}`}
      data-hue={hue}
      aria-hidden
    >
      {icon ? (
        <Icon name={icon} size={pictureSizes[size]} />
      ) : (
        [...name.trim()][0]
      )}
    </span>
  );
}
