import type { ReactNode } from 'react';
import { Popover as AriaPopover, DialogTrigger } from 'react-aria-components';

import { css } from '@emotion/css';

import { DialogBody } from '../internal/DialogBody';
import { motion } from '../motion';
import { theme } from '../theme';

type PopoverProps = {
  title: string;
  /** The `Button`, `IconButton` or `TextLink` that opens it. */
  trigger: ReactNode;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  actions?: ReactNode;
  children: ReactNode;
};

const popoverClass = css({
  display: 'flex',
  width: 'min(360px, calc(100vw - 24px))',
  borderRadius: theme.corner.dialog,
  background: theme.color.card,
  boxShadow: theme.shadow.near,
  outline: 'none',
  overflow: 'hidden',
  transformOrigin: 'var(--trigger-anchor-point)',
  ...motion.steady,
  '&[data-entering]': motion.dialogIn,
  '&[data-exiting]': motion.dialogOut,
});

/** A small dialog beside what opened it, for a quick answer such as an amount. For a list of actions use `Menu`. */
export function Popover({
  title,
  trigger,
  isOpen,
  onOpenChange,
  actions,
  children,
}: PopoverProps) {
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <AriaPopover
        className={popoverClass}
        placement="bottom start"
        offset={8}
        containerPadding={12}
        data-surface="raised"
      >
        <DialogBody title={title} inset="tight" actions={actions}>
          {children}
        </DialogBody>
      </AriaPopover>
    </DialogTrigger>
  );
}
