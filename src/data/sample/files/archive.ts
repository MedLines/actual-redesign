import { BudgetSourceError } from '../../BudgetSourceError';
import type { ImportedCounts } from '../../types';
import { readZip, writeZip } from '../../zip';
import { type BudgetDocument, documentKeys, emptyDocument } from '../document';

import { invalidFile, readJsonObject } from './readJson';

const DOCUMENT_FILE = 'budget.json';
const METADATA_FILE = 'metadata.json';
/** What a real Actual export keeps its budget in. */
const DATABASE_FILE = 'db.sqlite';

type BudgetArchive = { name: string; document: BudgetDocument };

function encode(value: unknown): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(JSON.stringify(value));
}

export function writeArchive({ name, document }: BudgetArchive): Uint8Array {
  return writeZip([
    { name: METADATA_FILE, bytes: encode({ budgetName: name }) },
    { name: DOCUMENT_FILE, bytes: encode(document) },
  ]);
}

/** Whether every part of the budget is there and is a list where it should. */
function isDocument(value: object): value is BudgetDocument {
  const parts = new Map(Object.entries(value));
  return documentKeys.every(key => {
    const part: unknown = parts.get(key);
    return (
      typeof part === 'object' &&
      part !== null &&
      Array.isArray(part) === Array.isArray(emptyDocument[key])
    );
  });
}

export async function readArchive(
  input: Uint8Array,
  filename: string,
): Promise<BudgetArchive> {
  const entries = await readZip(input);
  const find = (name: string) =>
    entries.find(entry => entry.name.split('/').at(-1) === name)?.bytes;
  const documentFile = find(DOCUMENT_FILE);
  if (!documentFile) {
    throw find(DATABASE_FILE)
      ? new BudgetSourceError(
          'not-supported',
          'The sample cannot open the database of a real budget',
        )
      : invalidFile();
  }
  const document = readJsonObject(documentFile);
  if (!isDocument(document)) throw invalidFile();
  const metadataFile = find(METADATA_FILE);
  const { budgetName } = metadataFile ? readJsonObject(metadataFile) : {};
  return {
    name:
      typeof budgetName === 'string'
        ? budgetName
        : filename.replace(/\.[^.]+$/, ''),
    document,
  };
}

export function countContents(document: BudgetDocument): ImportedCounts {
  const budgeted = new Set([
    ...Object.keys(document.envelopeBudgets),
    ...Object.keys(document.trackingBudgets),
  ]);
  return {
    accounts: document.accounts.length,
    categoryGroups: document.categoryGroups.length,
    categories: document.categories.length,
    payees: document.payees.filter(({ transfer_acct }) => !transfer_acct)
      .length,
    transactions: document.transactions.filter(({ is_child }) => !is_child)
      .length,
    budgetMonths: budgeted.size,
    rules: document.rules.length,
    schedules: document.schedules.length,
    tags: document.tags.length,
  };
}
