import { type ReactNode, useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { IconButton } from '../primitives/IconButton';
import { media, theme } from '../theme';

import { sinkAway } from './movement/leave';

const { color, corner, shadow, space } = theme;

/** Long enough to read it and to reach its button. */
const STAYS_FOR = 8000;

export type CornerNoteProps = {
  /** Its name for screen readers. */
  label: string;
  /** One or two short lines of `Text`. */
  children: ReactNode;
  /** One `Button` with `size="small"`. */
  action?: ReactNode;
  /** After the close button, or by itself when nobody points at it. */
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
  gap: space[4],
  minWidth: 0,
});
const actionClass = css({ marginTop: space[8] });

/** The card of a `CornerNote`, with the time it stays. */
export function CornerNoteCard({
  label,
  children,
  action,
  onClose,
}: CornerNoteProps) {
  const { t } = useTranslation();
  const [isPointedAt, setIsPointedAt] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isWaiting = isPointedAt || hasFocus;
  const leaveNow = useEffectEvent(onClose);
  useEffect(() => {
    if (isWaiting) return;
    const timer = window.setTimeout(() => leaveNow(), STAYS_FOR);
    return () => window.clearTimeout(timer);
  }, [isWaiting]);

  return (
    <section
      ref={sinkAway}
      className={noteClass}
      data-surface="raised"
      role="status"
      aria-label={label}
      onPointerEnter={() => setIsPointedAt(true)}
      onPointerLeave={() => setIsPointedAt(false)}
      onFocus={() => setHasFocus(true)}
      onBlur={() => setHasFocus(false)}
    >
      <div className={contentClass}>
        {children}
        {action && <div className={actionClass}>{action}</div>}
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
