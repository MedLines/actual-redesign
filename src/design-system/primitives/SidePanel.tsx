import type { ReactNode } from 'react';

import { DialogBody } from '../internal/DialogBody';
import { ModalFrame } from '../internal/ModalFrame';

type SidePanelProps = {
  title: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  picture?: ReactNode;
  headerActions?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
};

/** Everything about one thing in a list, at the side of the page, so the list stays in sight. A sheet on a phone. */
export function SidePanel({ isOpen, onOpenChange, ...body }: SidePanelProps) {
  return (
    <ModalFrame
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      position="side"
      width={440}
    >
      <DialogBody inset="tight" {...body} />
    </ModalFrame>
  );
}
