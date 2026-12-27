import { describe, expect, it } from 'vitest';

import { homeBudget } from '../seeds/homeBudget';
import { createMemoryStorage } from '../storage';

import { readStoredDocument, writeStoredDocument } from './storedDocument';

describe('a stored budget', () => {
  it('comes back as it was', () => {
    const storage = createMemoryStorage();
    const document = homeBudget();
    for (const transactions of [document.transactions, []]) {
      const written = { ...document, transactions };
      writeStoredDocument(storage, 'budget', written);
      expect(readStoredDocument(storage, 'budget')).toEqual(written);
    }
    expect(readStoredDocument(storage, 'another')).toBeNull();
  });

  it('opens when its transactions were stored as a list', () => {
    const storage = createMemoryStorage();
    const document = homeBudget();
    storage.write('budget', document);
    expect(readStoredDocument(storage, 'budget')).toEqual(document);
  });

  it('takes much less room than a list', () => {
    const storage = createMemoryStorage();
    const { transactions } = homeBudget();
    const sizeOf = (value: unknown) => JSON.stringify(value).length;
    writeStoredDocument(storage, 'budget', homeBudget());
    const stored = storage.read<{ transactions: unknown }>('budget');
    expect(sizeOf(stored?.transactions)).toBeLessThan(sizeOf(transactions) / 3);
  });
});
