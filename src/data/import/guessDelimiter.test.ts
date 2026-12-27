import { describe, expect, it } from 'vitest';

import { guessDelimiter } from './guessDelimiter';

describe('guessDelimiter', () => {
  it.each([
    [',', 'Date,Payee,Amount\n2026-12-01,"Lidl; Berlin",-12.50'],
    ['\t', 'Date\tPayee\tAmount\n2026-12-01\tLidl, Berlin\t-12.50'],
    ['|', 'Date|Payee|Amount\n2026-12-01|Lidl|-12.50'],
    [',', 'Only one column'],
    [',', ''],
  ])('finds %j', (delimiter, text) => {
    expect(guessDelimiter(text)).toBe(delimiter);
  });

  it('is not misled by decimal commas or by lines above the table', () => {
    const rows = [
      '01.12.2026;Lidl, Berlin;Karte;-12,50',
      '02.12.2026;Bean Yard;Karte;-3,20',
    ];
    const above = ['Konto;DE00 1234', 'Zeitraum: 01.12.2026, 31.12.2026', ''];
    const header = 'Datum;Name;Text;Betrag';
    expect(guessDelimiter(rows.join('\r\n'))).toBe(';');
    expect(guessDelimiter([...above, header, ...rows].join('\r\n'))).toBe(';');
  });
});
