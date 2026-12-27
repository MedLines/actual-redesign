import { describe, expect, it } from 'vitest';

import type { ImportSettings, ParsedFile } from '../types';

import { parseCsv } from './csv';
import { exportTransactions } from './exportTransactions';
import {
  completeSettings,
  defaultImportSettings,
  importCandidates,
} from './importCandidates';
import { guessDateFormat, parseImportDate } from './importDates';
import { parseFile } from './parseFile';

import { getCurrency } from '@/lib/currencies';

const inDollars = { categories: [], currency: getCurrency('USD') };
const inYen = { categories: [], currency: getCurrency('JPY') };

const bytes = (text: string) => new TextEncoder().encode(text);

function transactionsIn(file: ParsedFile) {
  if (file.kind !== 'transactions') throw new Error('These are rows');
  return file.transactions;
}

describe('CSV', () => {
  const text = [
    'My bank',
    'Date,Payee,Notes,Amount',
    '26/12/2026,"Smith, ""Bob""",Rent,"-1.234,50"',
    '',
    '13/12/2026,Lidl,,-12',
    'Total,,,0',
  ].join('\r\n');

  it('reads quotes and leaves out the lines around the table', () => {
    const file = parseCsv(text, { skipStartLines: 1, skipEndLines: 1 });
    expect(file).toMatchObject({
      columns: ['Date', 'Payee', 'Notes', 'Amount'],
      rows: [{ Payee: 'Smith, "Bob"' }, { Payee: 'Lidl' }],
    });
    expect(parseCsv('a', { skipStartLines: 3 }).errors).toHaveLength(1);
  });

  it('becomes transactions with what it guesses', () => {
    const file = parseCsv(text, { skipStartLines: 1, skipEndLines: 1 });
    const settings = completeSettings(file, defaultImportSettings);
    expect(settings.dateFormat).toBe('dd mm yyyy');
    const { candidates, problems } = importCandidates(
      file,
      settings,
      inDollars,
    );
    expect(problems).toEqual([]);
    expect(candidates).toMatchObject([
      { date: '2026-12-26', amount: -123450, notes: 'Rent' },
      { date: '2026-12-13', amount: -1200, notes: null },
    ]);
  });

  it('has the decimals of the currency', () => {
    const file = parseCsv('Date,Payee,Amount\n2026-12-01,A,-1200');
    const settings = completeSettings(file, defaultImportSettings);
    expect(importCandidates(file, settings, inYen).candidates).toMatchObject([
      { amount: -1200 },
    ]);
  });

  it('takes money in and out from two columns or from a word', () => {
    const file = parseCsv('Date,Payee,Out,In,Way\n2026-12-01,A,5,,out');
    const mapping = {
      date: 'Date',
      payee: 'Payee',
      notes: null,
      category: null,
      amount: 'Out',
      inflow: 'In',
      outflow: 'Out',
      inOut: 'Way',
    };
    const read = (fields: Partial<ImportSettings>) =>
      importCandidates(
        file,
        {
          ...defaultImportSettings,
          mapping,
          dateFormat: 'yyyy mm dd',
          ...fields,
        },
        inDollars,
      ).candidates[0]?.amount;
    expect(read({ amountMode: 'split' })).toBe(-500);
    expect(read({ amountMode: 'in-out', outValue: 'out' })).toBe(-500);
    expect(read({ amountMode: 'in-out', outValue: 'x' })).toBe(500);
    expect(read({ flipAmount: true, multiplier: 2 })).toBe(-1000);
  });
});

describe('dates in files', () => {
  it('reads names of months and dates without separators', () => {
    expect(parseImportDate('26 Dec. 2026', 'dd mm yyyy')).toBe('2026-12-26');
    expect(parseImportDate('20261226', 'yyyy mm dd')).toBe('2026-12-26');
    expect(parseImportDate('12/26/26', 'mm dd yy')).toBe('2026-12-26');
    expect(parseImportDate('31/02/2026', 'dd mm yyyy')).toBeNull();
  });

  it('picks the format that reads the most dates', () => {
    expect(guessDateFormat(['01/02/2026', '13/02/2026'])).toBe('dd mm yyyy');
    expect(guessDateFormat(['pending', '13.02.2026', ''])).toBe('dd mm yyyy');
    expect(guessDateFormat(['01/02/2026', 'pending'])).toBe('mm dd yyyy');
    expect(guessDateFormat([])).toBe('yyyy mm dd');
  });
});

describe('OFX', () => {
  const statement = (body: string) =>
    `OFXHEADER:100\nENCODING:USASCII\nCHARSET:1252\n\n<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>${body}</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`;

  it('reads the old format without closing tags, and its entities', async () => {
    const file = await parseFile(
      bytes(
        statement(
          '<STMTTRN>\n<TRNTYPE>DEBIT\n<DTPOSTED>20261226120000[-5:EST]\n<TRNAMT>-19,78\n<FITID>42\n<NAME>B&amp;Q &#38; Sons\n<MEMO>Paint\n</STMTTRN>',
        ),
      ),
      'statement.QFX',
    );
    expect(transactionsIn(file)).toEqual([
      {
        date: '2026-12-26',
        amount: -19.78,
        payee_name: 'B&Q & Sons',
        imported_payee: 'B&Q & Sons',
        notes: 'Paint',
        category: null,
        imported_id: '42',
      },
    ]);
  });

  it('uses the memo for a missing payee and says what it cannot read', async () => {
    const file = await parseFile(
      bytes(
        statement(
          [
            '<STMTTRN><DTPOSTED>20261226</DTPOSTED><TRNAMT>none</TRNAMT><MEMO>Cash</MEMO></STMTTRN>',
            '<STMTTRN><DTPOSTED>soon</DTPOSTED><TRNAMT>-5</TRNAMT></STMTTRN>',
            '<STMTTRN><TRNAMT>-5</TRNAMT></STMTTRN>',
          ].join(''),
        ),
      ),
      'a.ofx',
    );
    expect(transactionsIn(file)).toMatchObject([
      { payee_name: 'Cash', notes: null, amount: null, amountText: 'none' },
      { date: 'soon' },
      { date: '' },
    ]);
    const settings = completeSettings(file, defaultImportSettings);
    expect(importCandidates(file, settings, inDollars)).toEqual({
      candidates: [],
      problems: [
        { row: 0, field: 'amount' },
        { row: 1, field: 'date' },
        { row: 2, field: 'date' },
      ],
    });
  });
});

describe('QIF', () => {
  it('keeps the category', async () => {
    const file = await parseFile(
      bytes(
        "!Type:Bank\nD12/26'26\nT-1,234.50\nPLidl\nMWeekly\nLFood:Groceries\n^\n",
      ),
      'a.qif',
    );
    expect(transactionsIn(file)).toMatchObject([
      { amount: -1234.5, payee_name: 'Lidl', category: 'Groceries' },
    ]);
    const settings = completeSettings(file, defaultImportSettings);
    const { candidates } = importCandidates(file, settings, {
      ...inDollars,
      categories: [{ id: 'groceries', name: 'Groceries' }],
    });
    expect(candidates).toMatchObject([
      { date: '2026-12-26', category: 'groceries', notes: 'Weekly' },
    ]);
  });

  it('keeps what it cannot read as a problem', async () => {
    const file = await parseFile(
      bytes('!Type:Bank\nD12/26/2026\nTnone\nPLidl\n^\nT-5\n^\n'),
      'a.qif',
    );
    expect(transactionsIn(file)).toHaveLength(2);
    const settings = completeSettings(file, defaultImportSettings);
    expect(importCandidates(file, settings, inDollars).problems).toEqual([
      { row: 0, field: 'amount' },
      { row: 1, field: 'date' },
    ]);
  });

  it('refuses anything else', async () => {
    expect((await parseFile(bytes('hello'), 'a.qif')).errors).toHaveLength(1);
  });
});

describe('CAMT', () => {
  const detail = (amount: string, name: string) =>
    `<TxDtls><Amt Ccy="EUR">${amount}</Amt><RltdPties><Cdtr><Nm>${name}</Nm></Cdtr></RltdPties><RmtInf><Ustrd>For ${name}</Ustrd></RmtInf></TxDtls>`;
  const entry = (details: string) =>
    `<?xml version="1.0" encoding="UTF-8"?><Document><BkToCstmrStmt><Stmt><Ntry><Amt Ccy="EUR">30.00</Amt><CdtDbtInd>DBIT</CdtDbtInd><BookgDt><Dt>2026-12-24</Dt></BookgDt><ValDt><Dt>2026-12-26</Dt></ValDt><AcctSvcrRef>ref</AcctSvcrRef><NtryDtls>${details}</NtryDtls></Ntry></Stmt></BkToCstmrStmt></Document>`;

  it('uses the value date and takes a batch apart', async () => {
    const file = await parseFile(
      bytes(entry(detail('10.00', 'Ann') + detail('20.00', 'Bo'))),
      'a.xml',
    );
    expect(transactionsIn(file)).toMatchObject(
      [
        { date: '2026-12-26', amount: -10, payee_name: 'Ann', notes: null },
        { date: '2026-12-26', amount: -20, payee_name: 'Bo', notes: null },
      ].map(({ notes: _notes, ...rest }) => rest),
    );
  });

  it('keeps what it cannot read as a problem', async () => {
    const file = await parseFile(
      bytes(
        entry('')
          .replace('30.00', 'none')
          .replace('</Ntry>', '</Ntry><Ntry><Amt>5</Amt></Ntry>'),
      ),
      'a.xml',
    );
    const settings = completeSettings(file, defaultImportSettings);
    expect(importCandidates(file, settings, inDollars).problems).toEqual([
      { row: 0, field: 'amount' },
      { row: 1, field: 'date' },
    ]);
  });

  it('keeps a batch whole when a part has no amount', async () => {
    const file = await parseFile(
      bytes(entry('<TxDtls/>' + detail('20.00', 'Bo'))),
      'a.xml',
    );
    expect(transactionsIn(file)).toMatchObject([
      { amount: -30, imported_id: 'ref' },
    ]);
  });
});

describe('export', () => {
  it('writes the parts of a split and what is cleared', () => {
    const base = {
      account: 'a',
      date: '2026-12-26',
      payee: 'p',
      category: null,
      notes: null,
      cleared: true,
      reconciled: false,
      imported_id: null,
      imported_payee: null,
      transfer_id: null,
      schedule: null,
      starting_balance_flag: false,
      sort_order: 1,
      is_parent: false,
      is_child: false,
      parent_id: null,
      subtransactions: [],
      error: null,
    };
    const part = {
      ...base,
      id: '2',
      amount: -500,
      category: 'c',
      notes: '=1+1',
    };
    const write = (code: string) =>
      exportTransactions(
        [{ ...base, id: '1', amount: -500, subtransactions: [part] }],
        {
          currency: getCurrency(code),
          accounts: [],
          payees: [
            {
              id: 'p',
              name: 'A, B',
              transfer_acct: null,
              favorite: false,
              learn_categories: true,
            },
          ],
          categoryGroups: [
            {
              id: 'g',
              name: 'Food',
              is_income: false,
              hidden: false,
              categories: [
                {
                  id: 'c',
                  name: 'Groceries',
                  group_id: 'g',
                  is_income: false,
                  hidden: false,
                },
              ],
            },
          ],
        },
      );
    expect(write('USD').trim().split('\n').slice(1)).toEqual([
      ',2026-12-26,"A, B",(SPLIT INTO 1) ,,,0,-5,Cleared',
      ',2026-12-26,"A, B",(SPLIT 1 OF 1) =1+1,Food,Groceries,-5,0,Cleared',
    ]);
    expect(write('JPY')).toContain(',0,-500,Cleared');
  });
});
