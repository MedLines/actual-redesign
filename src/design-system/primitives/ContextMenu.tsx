import { useRef, useState, type ReactNode } from 'react';
import { useContextMenu } from 'react-aria';
import { Menu as AriaMenu, Popover } from 'react-aria-components';

import { css } from '@emotion/css';

import { menuListClass, menuPanelClass } from '../internal/menuStyles';

type ContextMenuProps = {
  label: string;
  /** The same items as the menu behind the three dots. Never the only way to an action. */
  items: ReactNode;
  children: ReactNode;
};

const areaClass = css({ position: 'relative' });
const pointClass = css({ position: 'absolute', width: 0, height: 0 });

/** Opens a menu where you right-click, hold a finger, or press the menu key. */
export function ContextMenu({ label, items, children }: ContextMenuProps) {
  const pointRef = useRef<HTMLSpanElement>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { contextMenuProps } = useContextMenu({
    onContextMenu: ({ x, y }) => {
      setPoint({ x, y });
      setIsOpen(true);
    },
  });
  const close = () => setIsOpen(false);

  return (
    <div {...contextMenuProps} className={areaClass}>
      {children}
      <span
        ref={pointRef}
        className={pointClass}
        style={{ left: point?.x, top: point?.y }}
      />
      <Popover
        className={menuPanelClass}
        triggerRef={pointRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom start"
        offset={2}
        containerPadding={12}
      >
        <AriaMenu
          className={menuListClass}
          aria-label={label}
          autoFocus="first"
          onClose={close}
          onAction={close}
        >
          {items}
        </AriaMenu>
      </Popover>
    </div>
  );
}
