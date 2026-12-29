import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { IconButton } from '../primitives/IconButton';
import { media, theme } from '../theme';

import { announce } from './announce';
import { sinkAway } from './movement/leave';

const { color, corner, shadow, space } = theme;

export type CornerNoteProps = {
  /** Its name for screen readers. */
  label: string;
  /** One or two short lines of `Text`. */
  children: ReactNode;
  /** One `Button` with `size="small"`. */
  action?: ReactNode;
  onClose: () => void;
};

const noteClass = css({
  position: 'fixed',
  zIndex: 90,
  right: space[24],
  bottom: space[24],
  display: 'flex',
  alignItems: 'flex-start',
  gap: space[16],
  width: '320px',
  padding: `${space[16]} ${space[12]} ${space[16]} ${space[16]}`,
  borderRadius: corner.card,
  background: color.card,
  boxShadow: shadow.near,
  ...motion.steady,
  ...motion.toastIn,
  [media.phone]: {
    right: space[12],
    bottom: '96px',
    left: space[12],
    width: 'auto',
  },
  // Above a `FloatingBar`, whose buttons stay in reach.
  'html:has([data-floating-bar]) &': {
    bottom: '88px',
    [media.phone]: { bottom: '168px' },
  },
});
const contentClass = css({
  display: 'grid',
  flex: 1,
  justifyItems: 'start',
  gap: space[12],
  minWidth: 0,
});
const wordsClass = css({ display: 'grid', gap: space[4] });

/** The notes that a screen reader has read out. */
const announced = new Set<string>();

/** The card of a `CornerNote`. */
export function CornerNoteCard({
  label,
  children,
  action,
  onClose,
}: CornerNoteProps) {
  const { t } = useTranslation();
  const content = useRef<HTMLDivElement>(null);
  const cameFrom = useRef<HTMLElement>(null);
  // It comes by itself, away from where a screen reader is reading. Not again when it was only out of the way of a dialog.
  useEffect(() => {
    if (announced.has(label)) return;
    announced.add(label);
    announce(content.current?.innerText ?? '');
  }, [label]);
  // The keyboard goes back to where it was, not to the top of the page.
  useLayoutEffect(() => {
    const card = content.current?.closest('section');
    return () => {
      if (!card?.contains(document.activeElement)) return;
      const back = cameFrom.current?.isConnected
        ? cameFrom.current
        : document.querySelector<HTMLElement>('main button, main a');
      back?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <section
      ref={sinkAway}
      className={noteClass}
      data-surface="raised"
      aria-label={label}
      onFocus={({ currentTarget, relatedTarget }) => {
        const isFromPage =
          relatedTarget instanceof HTMLElement &&
          !currentTarget.contains(relatedTarget) &&
          !relatedTarget.closest('[role="menu"]');
        if (isFromPage) cameFrom.current = relatedTarget;
      }}
    >
      <div className={contentClass}>
        <div ref={content} className={wordsClass}>
          {children}
        </div>
        {action}
      </div>
      <IconButton
        icon="close"
        label={t('Close')}
        size="row"
        look="quiet"
        hasTooltip={false}
        onPress={onClose}
      />
    </section>
  );
}
