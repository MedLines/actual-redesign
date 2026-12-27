import { expect, it } from 'vitest';

import { phoneTabOf } from './phoneTabOf';

import { paths } from '@/navigation';

it('gives each page its tab', () => {
  expect(phoneTabOf(paths.budget())).toBe('budget');
  expect(phoneTabOf(paths.account('checking'))).toBe('accounts');
  expect(phoneTabOf(paths.importTransactions())).toBe('accounts');
  expect(phoneTabOf(paths.reports())).toBe('reports');
  expect(phoneTabOf(paths.banks())).toBe('more');
});
