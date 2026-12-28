import { MenuItem as AriaMenuItem } from 'react-aria-components';

import { css } from '@emotion/css';

import { truncate } from '../internal/styles';
import { media, theme } from '../theme';

import { Icon, type IconName } from './Icon';

const { color, corner, space, text, weight } = theme;

type MenuItemProps = {
  children: string;
  icon?: IconName;
  /** At the end of the line, such as an amount. */
  detail?: string;
  /** The keys that do the same, `Ctrl O`. A phone does not show them. */
  keys?: string;
  /** Shows a tick, for an item that turns something on. */
  isSelected?: boolean;
  isDisabled?: boolean;
  href?: string;
  /** Opens another site in its own tab. */
  isExternal?: boolean;
  onPress?: () => void;
};

const itemClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  minHeight: '37px',
  padding: `${space[8]} ${space[12]}`,
  borderRadius: corner.row,
  color: color.onPopover,
  fontSize: text.body,
  fontWeight: weight.medium,
  letterSpacing: 'normal',
  cursor: 'pointer',
  outline: 'none',
  '&[data-focused], &[data-hovered]': { background: color.popoverHover },
  '&[data-disabled]': { opacity: 0.4, cursor: 'default' },
});
/** The small text stands on the same line as the label. */
const wordsClass = css({
  display: 'flex',
  flex: 1,
  alignItems: 'baseline',
  gap: space[12],
  minWidth: 0,
});
const labelClass = css({ ...truncate, flex: 1 });
const detailClass = css({
  fontSize: text.small,
  fontWeight: weight.regular,
  opacity: 0.65,
});

const keysClass = css({ [media.phone]: { display: 'none' } });

/** One action in a `Menu`. */
export function MenuItem({
  children,
  icon,
  detail,
  keys,
  isSelected = false,
  isDisabled,
  href,
  isExternal = false,
  onPress,
}: MenuItemProps) {
  return (
    <AriaMenuItem
      className={itemClass}
      textValue={children}
      isDisabled={isDisabled}
      href={href}
      {...(isExternal && { target: '_blank', rel: 'noreferrer' })}
      onAction={onPress}
    >
      {icon && <Icon name={icon} />}
      <span className={wordsClass}>
        <span className={labelClass}>{children}</span>
        {detail !== undefined && <span className={detailClass}>{detail}</span>}
        {keys !== undefined && (
          <span className={`${detailClass} ${keysClass}`}>{keys}</span>
        )}
      </span>
      {isSelected && <Icon name="check" size={16} />}
    </AriaMenuItem>
  );
}
