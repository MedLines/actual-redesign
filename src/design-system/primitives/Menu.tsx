import type { ReactNode } from 'react';
import { Menu as AriaMenu, MenuTrigger } from 'react-aria-components';

import { MenuPopover } from '../internal/MenuPopover';
import { menuListClass } from '../internal/menuStyles';

type MenuProps = {
  /** What the menu is about, `Checking`. */
  label: string;
  /** The `Button` or `IconButton` that opens it. */
  trigger: ReactNode;
  /** `MenuItem`, `MenuSection` and `MenuDivider`. */
  children: ReactNode;
  /** Which end of the trigger the menu lines up with. */
  align?: 'start' | 'end';
  onOpenChange?: (isOpen: boolean) => void;
};

/** The actions behind three dots or a button with a chevron. To set a value use `Select`. */
export function Menu({
  label,
  trigger,
  children,
  align = 'end',
  onOpenChange,
}: MenuProps) {
  return (
    <MenuTrigger onOpenChange={onOpenChange}>
      {trigger}
      <MenuPopover align={align}>
        <AriaMenu className={menuListClass} aria-label={label}>
          {children}
        </AriaMenu>
      </MenuPopover>
    </MenuTrigger>
  );
}
