import { Switch as AriaSwitch } from 'react-aria-components';

import { css } from '@emotion/css';

import { touchTarget } from '../internal/styles';
import { motion } from '../motion';
import { theme } from '../theme';

const { color, corner, shadow } = theme;

type SwitchProps = {
  /** What it turns on. The row it stands in shows the words. */
  label: string;
  isSelected: boolean;
  isDisabled?: boolean;
  onChange: (isSelected: boolean) => void;
};

const switchClass = css({
  ...touchTarget('-10px'),
  display: 'inline-flex',
  flex: 'none',
  width: '44px',
  height: '24px',
  padding: theme.space[2],
  borderRadius: corner.full,
  background: color.switchOff,
  cursor: 'pointer',
  ...motion.tint,
  '&[data-selected]': { background: color.ink },
  '&[data-disabled]': { opacity: 0.4, cursor: 'default' },
  '&[data-focus-visible]': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '2px',
  },
});
const knobClass = css({
  width: '20px',
  height: '20px',
  borderRadius: corner.full,
  background: color.knob,
  boxShadow: shadow.knob,
  ...motion.move,
  '[data-selected] > &': {
    background: color.card,
    transform: 'translateX(20px)',
  },
});

/** A setting that works the moment you change it. To pick rows or agree in a form use `Checkbox`. */
export function Switch({
  label,
  isSelected,
  isDisabled,
  onChange,
}: SwitchProps) {
  return (
    <AriaSwitch
      className={switchClass}
      aria-label={label}
      isSelected={isSelected}
      isDisabled={isDisabled}
      onChange={onChange}
    >
      <span className={knobClass} />
    </AriaSwitch>
  );
}
