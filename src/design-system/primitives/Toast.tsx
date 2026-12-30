import { useSyncExternalStore } from 'react';
import {
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as ToastRegion,
} from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { sinkAway } from '../internal/movement/leave';
import { swipeAway } from '../internal/movement/swipeAway';
import { motion } from '../motion';
import { media, theme } from '../theme';
import { useIsPhone } from '../useMedia';

import { Button } from './Button';
import { IconButton } from './IconButton';

const { color, corner, shadow, space, text, weight } = theme;

type ToastMessage = {
  /** What happened, `Groceries is covered with $7.80`. */
  text: string;
  /** Usually Undo. */
  action?: { label: string; onPress: () => void };
};
type ToastOptions = ToastMessage & {
  /** `problem` stays until it is closed or put right. */
  kind?: 'done' | 'problem';
};

const queue = new ToastQueue<ToastMessage & { kind: 'done' | 'problem' }>({
  maxVisibleToasts: 1,
});

/** Says that something happened, `toast({ text: t('Saved') })`. Returns a function that takes it away. */
export function toast({ kind = 'done', ...message }: ToastOptions): () => void {
  for (const visible of queue.visibleToasts) queue.close(visible.key);
  const key = queue.add(
    { ...message, kind },
    kind === 'done' ? { timeout: 6000 } : undefined,
  );
  return () => queue.close(key);
}

/** Whether a toast is in sight, so that a `CornerNote` can wait. */
export function useHasToast(): boolean {
  return useSyncExternalStore(
    onChange => queue.subscribe(onChange),
    () => queue.visibleToasts.length > 0,
  );
}

const regionClass = css({
  position: 'fixed',
  zIndex: 200,
  bottom: 0,
  left: '50%',
  maxWidth: 'calc(100vw - 24px)',
  // How far from the lower edge: above what stands there.
  '--toast-lift': space[24],
  transform: 'translate(-50%, calc(-1 * var(--toast-lift)))',
  outline: 'none',
  ...motion.move,
  [media.phone]: { '--toast-lift': '96px', width: 'calc(100vw - 24px)' },
  // Above a `FloatingBar`, whose buttons stay in reach.
  'html:has([data-floating-bar]) &': {
    '--toast-lift': '88px',
    [media.phone]: { '--toast-lift': '168px' },
  },
  // A sheet covers the bar at the bottom. Only its own buttons are still in the way.
  'html[data-veiled]:not(:has([data-moves="dialog"] footer)) &': {
    [media.phone]: {
      '--toast-lift': `max(${space[12]}, env(safe-area-inset-bottom))`,
    },
  },
});
const toastClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  minHeight: space[48],
  // The same room on the three sides of its button.
  padding: `${space[8]} ${space[8]} ${space[8]} ${space[20]}`,
  borderRadius: corner.dialog,
  background: color.popover,
  boxShadow: shadow.popover,
  color: color.onPopover,
  fontSize: text.body,
  fontWeight: weight.medium,
  outline: 'none',
  ...motion.steady,
  ...motion.toastIn,
});
const contentClass = css({ flex: 1, minWidth: 0, textWrap: 'pretty' });
const endClass = css({ paddingRight: space[12] });
const closeClass = css({ '& button': { color: 'inherit' } });

/** The place where toasts appear. The app has one. */
export function Toaster() {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  return (
    <ToastRegion queue={queue} className={regionClass}>
      {({ toast: { content, key, ...rest } }) => (
        <AriaToast
          ref={element => {
            const sink = sinkAway(element);
            const stop = element && swipeAway(element, () => queue.close(key));
            return () => {
              stop?.();
              sink?.();
            };
          }}
          toast={{ content, key, ...rest }}
          className={toastClass}
        >
          <ToastContent className={contentClass}>
            <Text slot="title">{content.text}</Text>
          </ToastContent>
          {content.action ? (
            <Button
              variant="onPopover"
              size={isPhone ? 'regular' : 'small'}
              onPress={() => {
                content.action?.onPress();
                queue.close(key);
              }}
            >
              {content.action.label}
            </Button>
          ) : (
            <span className={endClass} />
          )}
          {content.kind === 'problem' && (
            <span className={closeClass}>
              <IconButton
                icon="close"
                label={t('Close')}
                look="quiet"
                size="row"
                hasTooltip={false}
                onPress={() => queue.close(key)}
              />
            </span>
          )}
        </AriaToast>
      )}
    </ToastRegion>
  );
}
