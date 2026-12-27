import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { formatDay } from '@/lib/dates';
import {
  defaultMoneyFormat,
  formatMoney,
  type FormatMoneyOptions,
  type MoneyFormat,
} from '@/lib/money';

type FormatSettings = {
  /** The currency and the way numbers are written. */
  money: MoneyFormat;
  /** Puts dots in the place of every amount. */
  hidesAmounts: boolean;
  /** A date-fns pattern, `MM/dd/yyyy`. */
  datePattern: string;
  /** 0 is Sunday. */
  firstDayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** The day a calendar marks, `2026-12-26`. Without it, the day of the computer. */
  today?: string;
};

const defaultSettings: FormatSettings = {
  money: defaultMoneyFormat,
  hidesAmounts: false,
  datePattern: 'MM/dd/yyyy',
  firstDayOfWeek: 0,
};

const FormatContext = createContext(defaultSettings);

type FormatProviderProps = Partial<FormatSettings> & { children: ReactNode };

/** Tells every part how this budget writes amounts and dates. The app sets it once, from the settings. One inside it changes only what it names. */
export function FormatProvider({ children, ...changes }: FormatProviderProps) {
  const outer = useContext(FormatContext);
  const money = changes.money ?? outer.money;
  const hidesAmounts = changes.hidesAmounts ?? outer.hidesAmounts;
  const datePattern = changes.datePattern ?? outer.datePattern;
  const firstDayOfWeek = changes.firstDayOfWeek ?? outer.firstDayOfWeek;
  const today = changes.today ?? outer.today;
  const settings = useMemo(
    () => ({ money, hidesAmounts, datePattern, firstDayOfWeek, today }),
    [money, hidesAmounts, datePattern, firstDayOfWeek, today],
  );
  return <FormatContext value={settings}>{children}</FormatContext>;
}

/** Dots in the place of the digits, so `$1,234.50` reads `$•••`. */
export function maskAmount(amount: string): string {
  return amount.replace(/\d(?:.*\d)?/, '•••').replace(/^[+\u2212]/, '');
}

/** For words with an amount or a date in them. An amount alone is an `Amount`. */
export function useFormat() {
  const settings = useContext(FormatContext);
  return {
    ...settings,
    formatAmount(cents: number, options?: FormatMoneyOptions): string {
      const amount = formatMoney(cents, settings.money, options);
      return settings.hidesAmounts ? maskAmount(amount) : amount;
    },
    formatDate(day: string): string {
      return formatDay(day, settings.datePattern);
    },
  };
}
