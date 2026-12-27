import { expect, test } from 'vitest';

import { paths } from './paths';

test('leaves out what is not given', () => {
  expect(paths.budget()).toBe('/budget');
  expect(paths.budget('2026-12')).toBe('/budget?month=2026-12');
  expect(paths.report('net-worth')).toBe('/reports/view/net-worth');
  expect(paths.report('net-worth', 'w1')).toBe('/reports/view/net-worth/w1');
});

test('keeps an id with odd characters in one piece', () => {
  expect(paths.account('a/b c')).toBe('/accounts/a%2Fb%20c');
});
