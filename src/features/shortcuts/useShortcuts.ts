import { useEffect, useRef } from 'react';

import {
  isPageCovered,
  isSingleKey,
  isTyping,
  shortcutOf,
} from './matchShortcut';

import { useDevicePreferences } from '@/data';

/** What each key does, such as `{ n: add, 'mod+shift+z': redo, arrowleft: back }`. */
export type Shortcuts = Record<string, (() => void) | undefined>;

type ShortcutOptions = {
  isEnabled?: boolean;
  /** Also works while a field has the focus, for keys that no field uses. */
  worksWhileTyping?: boolean;
  /** Also works in a field until something is typed there, for undo, which then belongs to the field. */
  worksUntilTyped?: boolean;
};

/**
 * Keys for the whole page. `mod` is Ctrl, or Command on a Mac. They rest while
 * something lies over the page, and single letters follow the person's choice.
 */
export function useShortcuts(
  shortcuts: Shortcuts,
  {
    isEnabled = true,
    worksWhileTyping = false,
    worksUntilTyped = false,
  }: ShortcutOptions = {},
): void {
  const { data: preferences } = useDevicePreferences();
  const usesSingleKeys = preferences?.singleKeyShortcuts ?? true;
  const latest = useRef(shortcuts);
  useEffect(() => {
    latest.current = shortcuts;
  });

  useEffect(() => {
    if (!isEnabled) return;
    let hasTyped = false;
    const type = () => (hasTyped = true);
    const leave = () => (hasTyped = false);
    const press = (event: KeyboardEvent) => {
      const shortcut = shortcutOf(event);
      const run = latest.current[shortcut];
      if (!run || event.defaultPrevented) return;
      if (isSingleKey(shortcut) && !usesSingleKeys) return;
      const mayRun = worksWhileTyping || (worksUntilTyped && !hasTyped);
      if (!mayRun && isTyping(event.target)) return;
      if (isPageCovered()) return;
      event.preventDefault();
      run();
    };
    document.addEventListener('keydown', press);
    document.addEventListener('input', type);
    document.addEventListener('focusout', leave);
    return () => {
      document.removeEventListener('keydown', press);
      document.removeEventListener('input', type);
      document.removeEventListener('focusout', leave);
    };
  }, [isEnabled, usesSingleKeys, worksWhileTyping, worksUntilTyped]);
}
