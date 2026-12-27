import { useSyncExternalStore } from 'react';

import { media } from './theme';

function useMatches(rule: string): boolean {
  const query = rule.replace('@media ', '');
  return useSyncExternalStore(
    onChange => {
      const list = window.matchMedia?.(query);
      list?.addEventListener('change', onChange);
      return () => list?.removeEventListener('change', onChange);
    },
    () => window.matchMedia?.(query).matches ?? false,
  );
}

/** Whether the window is as narrow as a phone. Chooses an `ItemList` over a `Table`; for spacing alone use `media.phone`. */
export const useIsPhone = () => useMatches(media.phone);

/** Whether `side` of a `PageLayout` stands beside the cards. Where it does not, open details in a `SidePanel`. */
export const useHasSideColumn = () => useMatches(media.beside);

/** Whether the sidebar has no room for words. */
export const useIsNarrow = () => useMatches(media.narrow);

export const useIsCompact = () => useMatches(media.compact);

/** Whether long words on a button have room, such as `Assign to a category`. */
export const useIsRoomy = () => useMatches(media.roomy);

/** Whether three months of a budget have room beside each other. */
export const useIsWide = () => !useMatches(media.medium);

export const useIsTight = () => useMatches(media.tight);
