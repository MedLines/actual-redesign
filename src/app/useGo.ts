import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { prefersLessMotion, useIsPhone } from '@/design-system';
import { DIALOG, goBack, goSoon } from '@/navigation';

/** What is open over a page has one of these in the address. */
const OVER_PAGE = [DIALOG, 'category', 'payee', 'schedule', 'tag'];

/** The pages someone came through, by their place in the history of the browser. `null` had something open over it. */
const visited = new Map<number, string | null>();
const placeInHistory = (): number => window.history.state?.idx ?? 0;

/**
 * Opens the page of a link. On a phone it does what an app does there: a link to
 * the page someone came from goes back to it, where they left it, and one to the
 * page that is open goes to its top.
 */
export function useGo(): (href: string) => void {
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const { pathname, search, key } = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(search);
    const isCovered = OVER_PAGE.some(name => params.has(name));
    visited.set(placeInHistory(), isCovered ? null : pathname);
  }, [key, pathname, search]);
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
