import { type RefObject, useEffect, useEffectEvent } from 'react';

/**
 * Finishes the editing when the person goes on elsewhere on the page. Menus and
 * dialogs that belong to the fields stand outside the page and do not count.
 */
export function useFinishOutside(
  ref: RefObject<HTMLElement | null>,
  onFinish: () => void,
) {
  const finish = useEffectEvent(onFinish);
  useEffect(() => {
    const place = ref.current?.closest('main, [role="dialog"]');
    const onClick = (event: MouseEvent) => {
      const { target } = event;
      if (!(target instanceof Element) || !place?.contains(target)) return;
      if (ref.current?.contains(target) || !target.isConnected) return;
      finish();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [ref]);
}
