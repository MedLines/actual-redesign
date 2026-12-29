import { I18nextProvider, initReactI18next } from 'react-i18next';

import { renderHook } from '@testing-library/react';
import { createInstance } from 'i18next';
import { expect, test } from 'vitest';

import { useShareWords } from './useShareWords';

const i18n = createInstance();
await i18n.use(initReactI18next).init({
  lng: 'en',
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

const wordsOf = (
  amounts: {
    budgeted?: number;
    spent?: number;
    balance?: number;
    goal?: { amount: number } | null;
  },
  isPlanned = true,
) => {
  const { result } = renderHook(() => useShareWords(), {
    wrapper: ({ children }) => (
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    ),
  });
  const nothing = { budgeted: 0, spent: 0, balance: 0, goal: null };
  return result.current({ ...nothing, ...amounts }, isPlanned);
};

test('says how much is left, and of what', () => {
  expect(wordsOf({ budgeted: 500_00, spent: -388_00, balance: 164_00 })).toBe(
    '30% left, 164 of 552',
  );
});

test('says how much it is over', () => {
  expect(wordsOf({ budgeted: 160_00, spent: -187_00, balance: -8_00 })).toBe(
    '8 over, 187 spent',
  );
});

test('says how much of a goal is saved', () => {
  expect(
    wordsOf({ budgeted: 50_00, balance: 250_00, goal: { amount: 1000_00 } }),
  ).toBe('25% saved, 250 of 1,000');
});

test('says that nothing is budgeted only when that is so', () => {
  expect(wordsOf({})).toBe('Nothing is budgeted yet');
  expect(wordsOf({ spent: -20_00, balance: -20_00 }, false)).toBe(
    'Nothing is budgeted yet',
  );
});

test('knows a budget that only made up for last month', () => {
  expect(wordsOf({ budgeted: 7_80 })).toBe('0 left');
});

test('knows money that came back without a budget', () => {
  expect(wordsOf({ spent: 20_00, balance: 20_00 })).toBe('20 left');
});
