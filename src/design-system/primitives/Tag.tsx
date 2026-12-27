import { Button as AriaButton } from 'react-aria-components';

import { css } from '@emotion/css';

import { theme, type Hue } from '../theme';

type TagProps = {
  /** Without the #, which the tag draws itself. */
  name: string;
  hue?: Hue;
  /** Opens what carries this tag. Without it the tag is only text. */
  onPress?: () => void;
};

const tagClass = css({
  display: 'inline-block',
  flex: 'none',
  maxWidth: '100%',
  padding: `${theme.space[2]} ${theme.space[8]}`,
  overflow: 'hidden',
  borderRadius: theme.corner.full,
  background: theme.hue.wash,
  color: theme.hue.textStrong,
  fontSize: theme.text.small,
  fontWeight: theme.weight.medium,
  letterSpacing: 'normal',
  lineHeight: '18px',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  'button&[data-hovered]': { background: theme.hue.washStrong },
});

/** A label a person gave to transactions. For a state the app decides, use `Badge`. */
export function Tag({ name, hue = 'gray', onPress }: TagProps) {
  if (!onPress) {
    return (
      <span className={tagClass} data-hue={hue}>
        #{name}
      </span>
    );
  }
  return (
    <AriaButton className={tagClass} data-hue={hue} onPress={onPress}>
      #{name}
    </AriaButton>
  );
}
