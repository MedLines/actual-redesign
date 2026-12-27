import type { ReactNode } from 'react';

import { useDates, useMoney, usePreferences } from '@/data';
import { FormatProvider } from '@/design-system';

/** Hands the settings of the open budget to every amount and date on the page. */
export function Formats({ children }: { children: ReactNode }) {
  const { data: preferences } = usePreferences();
  const { settings } = useMoney();
  const { firstDayOfWeek, today } = useDates();
  return (
    <FormatProvider
      money={settings}
      hidesAmounts={preferences?.isPrivacyEnabled === 'true'}
      datePattern={preferences?.dateFormat}
      firstDayOfWeek={firstDayOfWeek}
      today={today}
    >
      {children}
    </FormatProvider>
  );
}
