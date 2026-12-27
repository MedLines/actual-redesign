import type { FormEvent, ReactNode, RefObject } from 'react';

import { css } from '@emotion/css';

import { DialogBody, type PhoneLook } from '../internal/DialogBody';
import { ModalFrame } from '../internal/ModalFrame';

type DialogProps = {
  title: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** `small` 440, `medium` 500, `large` 600, `wide` 980 for columns or a table. The whole width on a phone. */
  size?: 'small' | 'medium' | 'large' | 'wide';
  /** Opens beside this element. Without it, or when it is gone, in the middle. */
  anchorRef?: RefObject<Element | null>;
  /** `alert` asks before something that cannot be undone. It has no close button, only its two answers. */
  kind?: 'dialog' | 'alert';
  /** On a phone it rises as a `sheet`, or is a `page` of its own for a long form. */
  phoneLook?: PhoneLook;
  picture?: ReactNode;
  headerActions?: ReactNode;
  /** `Button`s. The one that does it is the last, with `variant="main"`; back, cancel and delete stand before it. */
  actions?: ReactNode;
  /** Makes it a form: Enter and the `submit` button call this. */
  onSubmit?: () => void;
  children?: ReactNode;
};

const widths = { small: 440, medium: 500, large: 600, wide: 980 } as const;
const formClass = css({ display: 'flex', flex: 1, minWidth: 0 });

/** Asks for something or shows something over the page, and comes up from the bottom on a phone. */
export function Dialog({
  title,
  isOpen,
  onOpenChange,
  size = 'small',
  anchorRef,
  kind = 'dialog',
  phoneLook = 'sheet',
  picture,
  headerActions,
  actions,
  onSubmit,
  children,
}: DialogProps) {
  const body = (
    <DialogBody
      title={title}
      picture={picture}
      headerActions={headerActions}
      isAlert={kind === 'alert'}
      phoneLook={phoneLook}
      actions={actions}
    >
      {children}
    </DialogBody>
  );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    onSubmit?.();
  };
  return (
    <ModalFrame
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      position="center"
      anchorRef={anchorRef}
      width={widths[size]}
      isPageOnPhone={phoneLook === 'page'}
    >
      {onSubmit ? (
        <form className={formClass} onSubmit={submit} noValidate>
          {body}
        </form>
      ) : (
        body
      )}
    </ModalFrame>
  );
}
