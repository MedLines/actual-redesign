import { BudgetSourceError } from '../BudgetSourceError';
import type { ParsedFile, ParseFileOptions } from '../types';
import { readZip } from '../zip';

import { noImportRows, toImportRows } from './csv';
import { findPath, type MarkupElement, parseMarkup } from './markup';

/** The formats Excel has itself that show a date, East Asian ones included. */
const builtInDateFormats = new Set([
  14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 50, 51, 52, 53,
  54, 55, 56, 57, 58,
]);

const DAY = 86_400_000;

type Workbook = {
  sheet: MarkupElement;
  sharedStrings: string[];
  /** For each cell style, whether it shows a number as a date. */
  isDateStyle: boolean[];
  firstDay: number;
};

function childrenOf(
  element: MarkupElement | undefined,
  name: string,
): MarkupElement[] {
  return element?.children.filter(child => child.name === name) ?? [];
}

/** A text can be cut into runs that each have their own font. */
function textOf(element: MarkupElement | undefined): string {
  if (!element) return '';
  const runs = element.children.filter(
    ({ name }) => name === 't' || name === 'r',
  );
  return element.text + runs.map(textOf).join('');
}

function isDateFormat(format: string): boolean {
  // Quoted text, colours and escaped characters can hold a d or a y as well.
  return /[dy]/i.test(format.replace(/"[^"]*"|\[[^\]]*\]|[\\_*]./g, ''));
}

function readDateStyles(styles: MarkupElement | undefined): boolean[] {
  const custom = new Map(
    childrenOf(findPath(styles, 'styleSheet', 'numFmts'), 'numFmt').map(
      ({ attributes }) => [attributes.numFmtId, attributes.formatCode ?? ''],
    ),
  );
  return childrenOf(findPath(styles, 'styleSheet', 'cellXfs'), 'xf').map(
    ({ attributes: { numFmtId } }) => {
      const format = custom.get(numFmtId);
      return format === undefined
        ? builtInDateFormats.has(Number(numFmtId))
        : isDateFormat(format);
    },
  );
}

/** A path in the workbook starts at the `xl` folder, unless it has a slash. */
function pathOf(target: string): string {
  const { pathname } = new URL(target, 'file:///xl/');
  return decodeURIComponent(pathname.slice(1));
}

/** Opens the sheet that was in front when the workbook was saved. */
async function readWorkbook(bytes: Uint8Array): Promise<Workbook | null> {
  const entries = await readZip(bytes);
  const read = (path: string) => {
    const entry = entries.find(({ name }) => name === path);
    return entry && parseMarkup(new TextDecoder().decode(entry.bytes));
  };
  const workbook = findPath(read('xl/workbook.xml'), 'workbook');
  const sheets = childrenOf(findPath(workbook, 'sheets'), 'sheet');
  const view = findPath(workbook, 'bookViews', 'workbookView');
  const active = sheets[Number(view?.attributes.activeTab ?? 0)] ?? sheets[0];
  const target = childrenOf(
    findPath(read('xl/_rels/workbook.xml.rels'), 'Relationships'),
    'Relationship',
  ).find(({ attributes }) => attributes.Id === active?.attributes.id)
    ?.attributes.Target;
  const sheet =
    target && findPath(read(pathOf(target)), 'worksheet', 'sheetData');
  if (!sheet) return null;

  const { date1904 = '' } = findPath(workbook, 'workbookPr')?.attributes ?? {};
  const startsIn1904 = date1904 === '1' || date1904 === 'true';
  return {
    sheet,
    sharedStrings: childrenOf(
      findPath(read('xl/sharedStrings.xml'), 'sst'),
      'si',
    ).map(textOf),
    isDateStyle: readDateStyles(read('xl/styles.xml')),
    firstDay: startsIn1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30),
  };
}

function readCell(cell: MarkupElement, workbook: Workbook): string {
  const { t: type, s: style = '0' } = cell.attributes;
  const value = textOf(findPath(cell, 'v'));
  switch (type) {
    case 'inlineStr':
      return textOf(findPath(cell, 'is'));
    case 'str':
    case 'e':
      return value;
    case 'd':
      return value.slice(0, 10);
  }
  if (value === '') return '';
  const number = Number(value);
  if (type === 's') return workbook.sharedStrings[number] ?? '';
  if (type === 'b') return number === 1 ? 'TRUE' : 'FALSE';
  if (workbook.isDateStyle[Number(style)]) {
    const day = new Date(workbook.firstDay + Math.floor(number) * DAY);
    return Number.isNaN(day.getTime()) ? value : day.toISOString().slice(0, 10);
  }
  // 0.30000000000000004 is written for what Excel shows as 0.3.
  return String(Number(number.toPrecision(15)));
}

/** `B7` is in column 1. */
function columnOf(reference: string): number {
  const letters = reference.toUpperCase().match(/^[A-Z]+/)?.[0] ?? '';
  return (
    [...letters].reduce(
      (index, letter) => index * 26 + letter.charCodeAt(0) - 64,
      0,
    ) - 1
  );
}

/** Rows and cells that are empty can be missing from the file. */
function readSheet(workbook: Workbook): string[][] {
  const rows: string[][] = [];
  for (const row of childrenOf(workbook.sheet, 'row')) {
    const cells: string[] = [];
    for (const cell of childrenOf(row, 'c')) {
      const { r: reference } = cell.attributes;
      cells[reference ? columnOf(reference) : cells.length] = readCell(
        cell,
        workbook,
      ).trim();
    }
    const { r: line } = row.attributes;
    rows[line ? Number(line) - 1 : rows.length] = Array.from(
      cells,
      cell => cell ?? '',
    );
  }
  return Array.from(rows, row => row ?? []);
}

/**
 * Reads an Excel workbook as rows, with dates as `2026-12-26`. Follows xlsx2csv
 * in Actual's
 * packages/loot-core/src/server/transactions/import/xlsx2csv.ts.
 */
export async function parseXlsx(
  bytes: Uint8Array,
  {
    hasHeaderRow = true,
    skipStartLines = 0,
    skipEndLines = 0,
  }: ParseFileOptions = {},
): Promise<ParsedFile> {
  let workbook: Workbook | null;
  try {
    workbook = await readWorkbook(bytes);
  } catch (error) {
    if (!(error instanceof BudgetSourceError)) throw error;
    workbook = null;
  }
  if (!workbook) return noImportRows('This does not look like an Excel file');

  const rows = readSheet(workbook);
  const start = Math.max(0, skipStartLines);
  const end = rows.length - Math.max(0, skipEndLines);
  if (start + rows.length - end > 0 && start >= end) {
    return noImportRows('Cannot skip more lines than exist in the file');
  }
  return toImportRows(
    rows.slice(start, end).filter(row => row.some(cell => cell !== '')),
    hasHeaderRow,
  );
}
