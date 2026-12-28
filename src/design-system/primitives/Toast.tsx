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
import { motion } from '../motion';
import { media, theme } from '../theme';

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
  bottom: space[24],
  left: '50%',
  maxWidth: 'calc(100vw - 24px)',
  transform: 'translateX(-50%)',
  outline: 'none',
  [media.phone]: { bottom: '96px', width: 'calc(100vw - 24px)' },
  // Above a `FloatingBar`, whose buttons stay in reach.
  'html:has([data-floating-bar]) &': {
    bottom: '88px',
    [media.phone]: { bottom: '168px' },
  },
});
const toastClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  minHeight: '52px',
  padding: `${space[4]} ${space[8]} ${space[4]} ${space[20]}`,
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
  return (
    <ToastRegion queue={queue} className={regionClass}>
      {({ toast: { content, key, ...rest } }) => (
        <AriaToast
          ref={sinkAway}
          toast={{ content, key, ...rest }}
          className={toastClass}
        >
          <ToastContent className={contentClass}>
            <Text slot="title">{content.text}</Text>
          </ToastContent>
          {content.action ? (
            <Button
              variant="onPopover"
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
