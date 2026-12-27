import { describe, expect, it } from 'vitest';

import {
  completeSettings,
  defaultImportSettings,
  importCandidates,
} from './importCandidates';
import { looksLikeDate } from './importDates';
import { guessMapping } from './importMapping';
import { parseFile } from './parseFile';

import { getCurrency } from '@/lib/currencies';

describe('guessMapping', () => {
  it('opens a German bank file without any choice', async () => {
    const text = [
      'Buchungstag;Valutadatum;Empfänger;Verwendungszweck;Betrag',
      '26.12.2026;27.12.2026;Stadtwerke Lindenau;Strom, Dezember;-1.234,56',
      'vorgemerkt;;Bäckerei Sommer;Kartenzahlung;-3,20',
      '01.12.2026;01.12.2026;Beispiel GmbH;Gehalt;2.500,00',
    ].join('\r\n');
    const file = await parseFile(
      new TextEncoder().encode(text),
      'umsaetze.csv',
      defaultImportSettings.fileOptions,
    );
    const settings = completeSettings(file, defaultImportSettings);
    expect(settings).toMatchObject({
      dateFormat: 'dd mm yyyy',
      amountMode: 'single',
      mapping: {
        date: 'Buchungstag',
        payee: 'Empfänger',
        notes: 'Verwendungszweck',
        amount: 'Betrag',
      },
    });
    const { candidates, problems } = importCandidates(file, settings, {
      categories: [],
      currency: getCurrency('EUR'),
    });
    expect(candidates).toMatchObject([
      {
        date: '2026-12-26',
        payee_name: 'Stadtwerke Lindenau',
        notes: 'Strom, Dezember',
        amount: -123456,
      },
      { date: '2026-12-01', payee_name: 'Beispiel GmbH', amount: 250000 },
    ]);
    expect(problems).toEqual([{ row: 1, field: 'date' }]);
  });

  it('never takes dates for the amount, or amounts for a date', () => {
    const rows = [
      { a: '12.50', b: '26.12.2026', c: '27.12.2026', d: 'Lidl' },
      { a: '1.234,56', b: '27.12.2026', c: '28.12.2026', d: 'Kiosk' },
    ];
    expect(guessMapping(['a', 'b', 'c', 'd'], rows)).toMatchObject({
      amount: 'a',
      date: 'b',
      payee: 'd',
      notes: null,
    });
    expect(guessMapping(['b', 'c'], rows).amount).toBeNull();
    expect(guessMapping(['a', 'd'], rows).date).toBeNull();
  });

  it('prefers the column with dates to one that only sounds like it', () => {
    const rows = [{ Mandate: 'M-17', Booked: '2026-12-26' }];
    expect(guessMapping(['Mandate', 'Booked'], rows).date).toBe('Booked');
    const two = [{ Booked: '26.12.2026', 'Value date': '27.12.2026' }];
    expect(guessMapping(['Booked', 'Value date'], two).date).toBe('Booked');
    expect(guessMapping(['Date'], [{ Date: '26 Dec 2026' }]).date).toBe('Date');
  });
});

describe('looksLikeDate', () => {
  it.each(['26.12.2026', '1.2.26', '12/31/2026', '2026-12-26 09:30'])(
    'takes %s',
    text => expect(looksLikeDate(text)).toBe(true),
  );
  it.each(['1.234,56', '12.50', '1.234.567', '-3,20', '32.13.2026', '4471'])(
    'refuses %s',
    text => expect(looksLikeDate(text)).toBe(false),
  );
});
