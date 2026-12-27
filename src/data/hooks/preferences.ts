import { useMemo } from 'react';

import type {
  DateFormat,
  DevicePreferences,
  SyncedPreferences,
} from '../types';

import { useBudgetSource, useSourceQuery } from './BudgetSourceContext';
import type { SourceQuery } from './ReadCache';
import { preferencesRead } from './reads';

import { getCurrency } from '@/lib/currencies';
import { formatDay, type Weekday } from '@/lib/dates';
import {
  defaultMoneyFormat,
  formatMoney,
  type FormatMoneyOptions,
  type MoneyFormat,
  parseMoney,
} from '@/lib/money';

const DEFAULT_DATE_FORMAT: DateFormat = 'MM/dd/yyyy';

const devicePreferencesRead: SourceQuery<DevicePreferences> = {
  key: ['device-preferences'],
  kinds: ['device-preferences'],
  read: source => source.getDevicePreferences(),
};

/** What is set for this budget. Anything missing has its default. */
export function usePreferences() {
  return useSourceQuery(preferencesRead);
}

/** What is set for this device, whichever budget is open. */
export function useDevicePreferences() {
  return useSourceQuery(devicePreferencesRead);
}

export function moneyFormatOf(preferences: SyncedPreferences): MoneyFormat {
  return {
    currency: getCurrency(preferences.defaultCurrencyCode ?? ''),
    numberFormat: preferences.numberFormat ?? defaultMoneyFormat.numberFormat,
    hideFraction: preferences.hideFraction === 'true',
    symbolPosition: preferences.currencySymbolPosition ?? 'before',
    spaceBetweenAmountAndSymbol:
      preferences.currencySpaceBetweenAmountAndSymbol === 'true',
  };
}

export type Money = {
  format: (amount: number, options?: FormatMoneyOptions) => string;
  /** Whole cents, or `null` when it cannot be read. Works out sums. */
  parse: (text: string) => number | null;
  settings: MoneyFormat;
};

/** Writes and reads amounts the way this budget does. */
export function useMoney(): Money {
  const { data: preferences } = usePreferences();
  return useMemo(() => {
    const settings = moneyFormatOf(preferences ?? {});
    return {
      settings,
      format: (amount, options) => formatMoney(amount, settings, options),
      parse: text => parseMoney(text, settings),
    };
  }, [preferences]);
}

export type Dates = {
  /** The day the budget is read on. */
  today: string;
  /** In the budget's own date format, or in a date-fns pattern. */
  format: (day: string, pattern?: string) => string;
  /** 0 is Sunday. */
  firstDayOfWeek: Weekday;
};

const weekdays: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];

export function firstDayOfWeekOf({
  firstDayOfWeekIdx = '0',
}: SyncedPreferences): Weekday {
  return weekdays[Number(firstDayOfWeekIdx)] ?? 0;
}

/** Writes dates the way this budget does, and knows what day it is. */
export function useDates(): Dates {
  const { source } = useBudgetSource();
  const { data: preferences } = usePreferences();
  const today = source.today();
  return useMemo(() => {
    const { dateFormat = DEFAULT_DATE_FORMAT } = preferences ?? {};
    return {
      today,
      format: (day, pattern = dateFormat) => formatDay(day, pattern),
      firstDayOfWeek: firstDayOfWeekOf(preferences ?? {}),
    };
  }, [preferences, today]);
}
