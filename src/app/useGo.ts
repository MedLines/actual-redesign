import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { prefersLessMotion, useIsPhone } from '@/design-system';
import { goBack, goSoon } from '@/navigation';

/** The pages someone came through, by their place in the history of the browser. */
const visited = new Map<number, string>();
const placeInHistory = (): number => window.history.state?.idx ?? 0;

/**
 * Opens the page of a link. On a phone it does what an app does there: a link to
 * the page someone came from goes back to it, where they left it, and one to the
 * page that is open goes to its top.
 */
export function useGo(): (href: string) => void {
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const { pathname, key } = useLocation();
  useEffect(() => {
    visited.set(placeInHistory(), pathname);
  }, [key, pathname]);
  return useCallback(
    href => {
      if (isPhone && href === window.location.pathname && window.scrollY > 0) {
        const behavior = prefersLessMotion() ? 'auto' : 'smooth';
        window.scrollTo({ top: 0, behavior });
        return;
      }
      goSoon(href, to => {
        const isBack = isPhone && visited.get(placeInHistory() - 1) === to;
        if (isBack) goBack(navigate);
        else void navigate(to);
      });
    },
    [isPhone, navigate],
  );
}
