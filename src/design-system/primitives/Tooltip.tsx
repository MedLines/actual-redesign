import type { ReactNode } from 'react';
import { TooltipTrigger } from 'react-aria-components';

import {
  TooltipBubble,
  type TooltipBubbleProps,
} from '../internal/TooltipBubble';

type TooltipProps = TooltipBubbleProps & {
  /** One `Button`, `IconButton`, `TextLink` or `PlainButton`, so a keyboard reaches the tip too. */
  children: ReactNode;
};

/** A short explanation on hover or focus. Never the only place something is said: a phone has no hover. */
export function Tooltip({ text, placement, children }: TooltipProps) {
  return (
    <TooltipTrigger delay={400} closeDelay={0}>
      {children}
      <TooltipBubble text={text} placement={placement} />
    </TooltipTrigger>
  );
}
