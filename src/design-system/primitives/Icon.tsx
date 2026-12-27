import { css } from '@emotion/css';

import { iconPaths } from '../internal/iconPaths';
import { motion } from '../motion';

export type IconName = keyof typeof iconPaths;
export const iconNames = Object.keys(iconPaths) as IconName[];

type IconProps = {
  name: IconName;
  size?: 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 22 | 23 | 26;
  /** Turns the icon for an open list or a group that is folded away. */
  turn?: 'none' | 'left' | 'over';
  /** Goes round while something is under way. */
  isTurning?: boolean;
};

const iconClass = css({ display: 'block', flex: 'none' });
const turningClass = css(motion.turn);
const foldingClass = css(motion.move);
const angle = {
  none: undefined,
  left: 'rotate(-90deg)',
  over: 'rotate(180deg)',
};

/** A drawing beside a word. It takes the colour of the text around it and says nothing to a screen reader. */
export function Icon({ name, size = 17, turn, isTurning = false }: IconProps) {
  return (
    <svg
      className={`${iconClass} ${isTurning ? turningClass : ''} ${turn ? foldingClass : ''}`}
      style={{ transform: turn && angle[turn] }}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
