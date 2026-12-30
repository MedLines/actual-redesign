import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { Modal, ModalOverlay } from 'react-aria-components';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { media, theme } from '../theme';
import { useIsPhone } from '../useMedia';

import { dragDown } from './movement/dragDown';
import { keepSteady } from './movement/steadyBox';
import { useBackCloses } from './useBackCloses';
import { useBesideAnchor } from './useBesideAnchor';
import { useFromPress } from './useFromPress';

type ModalFrameProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** Where it stands on a wide window. On a phone it always rises from the bottom. */
  position: 'center' | 'side' | 'bottom';
  width: 440 | 480 | 500 | 540 | 600 | 980;
  /** What it opens beside on a wide window. */
  anchorRef?: RefObject<Element | null>;
  /** Appears without movement, for something opened with the keyboard. */
  isInstant?: boolean;
  /** Off when leaving would lose something, so only its own buttons close it. */
  isDismissable?: boolean;
  /** On a phone it fills the screen, in the colour of a page. */
  isPageOnPhone?: boolean;
  children: ReactNode;
};

const positions = {
  center: { placeItems: 'center' },
  side: { placeItems: 'stretch end', padding: theme.space[12] },
  bottom: { placeItems: 'end center' },
} as const;

const pageShape = {
  height: '100%',
  maxHeight: 'none',
  borderRadius: 0,
  background: theme.color.page,
};
/** Says that a sheet can be pulled down. */
const handle = {
  content: '""',
  position: 'absolute',
  zIndex: 3,
  top: theme.space[8],
  left: '50%',
  width: theme.space[40],
  height: theme.space[4],
  borderRadius: theme.corner.full,
  background: theme.color.inkFaint,
  opacity: 0.4,
  translate: '-50%',
  pointerEvents: 'none',
} as const;
const still = { '&[data-entering], &[data-exiting]': { animation: 'none' } };

/** A question can open over a dialog, and the page stays dark until the last one closes. */
let openVeils = 0;

/** The veil and the box of everything that opens over the page. */
export function ModalFrame({
  isOpen,
  onOpenChange,
  position,
  width,
  anchorRef,
  isInstant = false,
  isDismissable = true,
  isPageOnPhone = false,
  children,
}: ModalFrameProps) {
  const isPhone = useIsPhone();
  const boxRef = useRef<HTMLDivElement>(null);
  useBesideAnchor(boxRef, anchorRef, isOpen);
  useLayoutEffect(() => {
    if (!isOpen) return;
    // The veil ends at the room kept for the scrollbar, so the page behind darkens that.
    const page = document.documentElement;
    openVeils += 1;
    page.toggleAttribute('data-veiled', true);
    return () => {
      openVeils -= 1;
      page.toggleAttribute('data-veiled', openVeils > 0);
    };
  }, [isOpen]);
  const isSheet = position === 'bottom';
  const isDraggable =
    isDismissable && (isPhone ? !isPageOnPhone : isSheet) && !isInstant;
  const closeRef = useRef(() => onOpenChange(false));
  useEffect(() => {
    closeRef.current = () => onOpenChange(false);
  }, [onOpenChange]);
  useBackCloses(isOpen && isDismissable, () => onOpenChange(false));
  const isCentred = position === 'center' && anchorRef === undefined;
  const holdSteady = useCallback(
    (box: HTMLDivElement | null) => {
      boxRef.current = box;
      if (!box) return;
      const letGo = [
        keepSteady(box, { isCentred: isCentred && !isPhone }),
        isDraggable && dragDown(box, () => closeRef.current()),
      ];
      return () => {
        for (const each of letGo) if (each) each();
      };
    },
    [isCentred, isDraggable, isPhone],
  );
  const way = useFromPress(isOpen);
  const fromPress = position === 'center' ? way : undefined;
  const veilClass = css({
    position: 'fixed',
    zIndex: 100,
    inset: 0,
    height: 'var(--visual-viewport-height)',
    display: 'grid',
    ...positions[position],
    background: isSheet ? theme.veil.sheet : theme.veil.regular,
    // Beside a row, that row has to stay readable.
    backdropFilter: isCentred ? theme.veil.blur : 'none',
    '&[data-entering]': motion.fadeIn,
    '&[data-exiting]': motion.fadeOut,
    [media.phone]: {
      placeItems: 'end stretch',
      padding: 0,
      background: theme.veil.sheet,
      backdropFilter: 'none',
    },
    ...(isInstant && still),
  });
  const sheetShape = {
    width: '100%',
    maxHeight: 'calc(100% - 64px)',
    borderRadius: `${theme.corner.dialog} ${theme.corner.dialog} 0 0`,
    '&[data-entering]': motion.sheetIn,
    '&[data-exiting]': motion.sheetOut,
  };
  const boxClass = css({
    display: 'flex',
    width: `min(${width}px, calc(100vw - 32px))`,
    maxHeight: position === 'side' ? 'none' : 'calc(100% - 48px)',
    overflow: 'hidden',
    borderRadius: theme.corner.dialog,
    background: theme.color.card,
    boxShadow: theme.shadow.dialog,
    '&[data-beside]': { position: 'absolute', margin: 0 },
    ...motion.steady,
    '&[data-entering]': motion.dialogIn,
    '&[data-exiting]': motion.dialogOut,
    ...(isSheet && { ...sheetShape, maxWidth: `${width}px` }),
    [media.phone]: {
      position: 'relative',
      ...sheetShape,
      ...(isPageOnPhone && pageShape),
      ...(isDraggable && { '&::before': handle }),
    },
    ...(isInstant && still),
  });
  return (
    <ModalOverlay
      className={veilClass}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={isDismissable}
    >
      <Modal
        ref={holdSteady}
        className={boxClass}
        style={fromPress}
        data-surface="raised"
        data-moves="dialog"
      >
        {children}
      </Modal>
    </ModalOverlay>
  );
}
