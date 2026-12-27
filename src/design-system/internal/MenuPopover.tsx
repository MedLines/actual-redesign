import { use, useLayoutEffect, useState, type ReactNode } from 'react';
import {
  Popover,
  PopoverContext,
  RootMenuTriggerStateContext,
  useSlottedContext,
} from 'react-aria-components';

import { menuPanelClass } from './menuStyles';

type MenuPopoverProps = {
  align: 'start' | 'end';
  children: ReactNode;
};

/** With this much room a menu opens below its button and scrolls. */
const enoughRoom = 200;

/** The panel of a `Menu`. React Aria alone would turn a long menu over its button, and over the page header. */
export function MenuPopover({ align, children }: MenuPopoverProps) {
  const isOpen = use(RootMenuTriggerStateContext)?.isOpen ?? false;
  const triggerRef = useSlottedContext(PopoverContext)?.triggerRef;
  const [isLow, setIsLow] = useState(false);
  useLayoutEffect(() => {
    const trigger = triggerRef?.current;
    if (!isOpen || !trigger) return;
    const { bottom } = trigger.getBoundingClientRect();
    setIsLow(window.innerHeight - bottom < enoughRoom);
  }, [isOpen, triggerRef]);
  return (
    <Popover
      className={menuPanelClass}
      placement={align === 'end' ? 'bottom end' : 'bottom start'}
      offset={6}
      containerPadding={12}
      shouldFlip={isLow}
    >
      {children}
    </Popover>
  );
}
