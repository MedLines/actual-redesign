import type { ReactNode } from 'react';

import { DialogBody } from '../internal/DialogBody';
import { ModalFrame } from '../internal/ModalFrame';

type SheetProps = {
  title: string;
  /** Off when `headerActions` takes the place of the title, such as `Tabs`. A screen reader still hears it. */
  isTitleShown?: boolean;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  picture?: ReactNode;
  headerActions?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
};

/** Comes up from the bottom of a phone with facts and an `ActionList`. A form belongs in a `Dialog`, which does the same on a phone. */
export function Sheet({ isOpen, onOpenChange, ...body }: SheetProps) {
  return (
    <ModalFrame
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      position="bottom"
      width={480}
    >
      <DialogBody inset="tight" {...body} />
    </ModalFrame>
  );
}
