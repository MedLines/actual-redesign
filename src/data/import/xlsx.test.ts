import { describe, expect, it } from 'vitest';

import { writeZip } from '../zip';

import { parseFile } from './parseFile';

type WorkbookParts = {
  sheet: string;
  strings?: string;
  formats?: string;
  styles?: string;
  settings?: string;
};

function workbook({
  sheet,
  strings = '',
  formats = '',
  styles = '',
  settings = '',
}: WorkbookParts): Uint8Array {
  const files = {
    'xl/workbook.xml': `<x:workbook xmlns:x="x" xmlns:r="r">${settings}<x:sheets><x:sheet name="Other" sheetId="1" r:id="rId1"/><x:sheet name="Bank" sheetId="2" r:id="rId2"/></x:sheets></x:workbook>`,
    'xl/_rels/workbook.xml.rels':
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': `<worksheet><sheetData>${sheet}</sheetData></worksheet>`,
    'xl/worksheets/sheet2.xml':
      '<worksheet><sheetData><row><c t="str"><v>Second</v></c></row></sheetData></worksheet>',
    'xl/sharedStrings.xml': `<sst>${strings}</sst>`,
    'xl/styles.xml': `<styleSheet><numFmts>${formats}</numFmts><cellXfs>${styles}</cellXfs></styleSheet>`,
  };
  return writeZip(
    Object.entries(files).map(([name, text]) => ({
      name,
      bytes: new TextEncoder().encode(text),
    })),
  );
}

async function rowsOf(parts: WorkbookParts): Promise<string[][]> {
  const file = await parseFile(workbook(parts), 'bank.XLSX', {
    hasHeaderRow: false,
  });
  if (file.kind !== 'rows') throw new Error('These are not rows');
  return file.rows.map(row => Object.values(row));
}

describe('Excel files', () => {
  it('reads every kind of cell', async () => {
    const rows = await rowsOf({
      strings:
        '<si><t>Smith &amp; Sons</t></si><si><r><t xml:space="preserve">Two </t></r><r><t>fonts</t></r></si>',
      sheet:
        '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="inlineStr"><is><t>inline</t></is></c></row>' +
        '<row r="2"><c r="A2" t="b"><v>1</v></c><c r="B2" t="str"><f>A1</f><v>formula</v></c><c r="C2"><v>-12.340000000000001</v></c></row>',
    });
    expect(rows).toEqual([
      ['Smith & Sons', 'Two fonts', 'inline'],
      ['TRUE', 'formula', '-12.34'],
    ]);
  });

  it('knows dates by their style', async () => {
    const parts = {
      formats:
        '<numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="0.00&quot; days&quot;"/>',
      styles:
        '<xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="164"/><xf numFmtId="165"/>',
      sheet:
        '<row><c s="1"><v>46382</v></c><c s="2"><v>46382.75</v></c><c s="3"><v>46382</v></c><c t="d"><v>2026-12-26T10:00:00</v></c></row>',
    };
    expect(await rowsOf(parts)).toEqual([
      ['2026-12-26', '2026-12-26', '46382', '2026-12-26'],
    ]);
    const [first] = await rowsOf({
      ...parts,
      settings: '<x:workbookPr date1904="1"/>',
    });
    expect(first?.[0]).toBe('2030-12-27');
  });

  it('keeps cells in their column and counts empty lines', async () => {
    const file = await parseFile(
      workbook({
        sheet:
          '<row r="1"><c r="A1" t="str"><v>My bank</v></c></row>' +
          '<row r="3"><c r="A3" t="str"><v>Date</v></c><c r="C3" t="str"><v>Amount</v></c></row>' +
          '<row r="4"><c r="C4"><v>5</v></c></row>',
      }),
      'bank.xlsx',
      { skipStartLines: 2 },
    );
    expect(file).toEqual({
      kind: 'rows',
      columns: ['Date', '2', 'Amount'],
      rows: [{ Date: '', '2': '', Amount: '5' }],
      errors: [],
    });
  });

  it('opens the sheet that was in front', async () => {
    const rows = await rowsOf({
      sheet: '',
      settings: '<x:bookViews><x:workbookView activeTab="1"/></x:bookViews>',
    });
    expect(rows).toEqual([['Second']]);
  });

  it('says so when it is something else', async () => {
    const text = new TextEncoder().encode('Date,Amount');
    expect((await parseFile(text, 'a.xlsx')).errors).toHaveLength(1);
    const empty = writeZip([{ name: 'a.txt', bytes: text }]);
    expect((await parseFile(empty, 'a.xlsx')).errors).toHaveLength(1);
  });
});
