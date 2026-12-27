import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDates } from '@/data';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** `just now`, `5 minutes ago`, `yesterday`. It keeps up while it is on screen. */
export function useTimeAgo(): (timestamp: number) => string {
  const { t, i18n } = useTranslation();
  const { today } = useDates();
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), MINUTE);
    return () => window.clearInterval(timer);
  }, []);

  // The day of the budget with the time of the clock on the wall.
  const now = new Date(`${today}T00:00`).setHours(
    clock.getHours(),
    clock.getMinutes(),
  );
  const words = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' });
  return timestamp => {
    const passed = Math.max(0, now - timestamp);
    if (passed < MINUTE) return t('just now');
    if (passed < HOUR)
      return words.format(-Math.floor(passed / MINUTE), 'minute');
    if (passed < DAY) return words.format(-Math.floor(passed / HOUR), 'hour');
    return words.format(-Math.floor(passed / DAY), 'day');
  };
}
