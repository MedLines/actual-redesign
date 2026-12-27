import { renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { useDayCellText, useDayText } from './useDayText';

import { formatDay } from '@/lib/dates';

const dates = {
  today: '2026-12-26',
  format: (day: string, pattern = 'dd.MM.yyyy') => formatDay(day, pattern),
  firstDayOfWeek: 0,
};
vi.mock('@/data', () => ({ useDates: () => dates }));

test('the year stands only with a date that is far away', () => {
  const { current: dayText } = renderHook(() => useDayText()).result;
  expect(dayText('2026-12-24')).toBe('Dec 24');
  expect(dayText('2027-01-09')).toBe('Jan 9');
  expect(dayText('2025-12-31')).toBe('Dec 31, 2025');
});

test('in a column a far date is short, in the format of the budget', () => {
  const { current: dayText } = renderHook(() => useDayCellText()).result;
  expect(dayText('2026-12-24')).toBe('Dec 24');
  expect(dayText('2025-12-31')).toBe('31.12.25');
});
