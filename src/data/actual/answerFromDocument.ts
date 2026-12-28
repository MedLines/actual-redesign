import type { BudgetSource } from '../BudgetSource';
import { createDocumentSource } from '../sample/createDocumentSource';
import type { DocumentStore } from '../sample/DocumentStore';

/** What our own copy of the budget knows, as it changes nothing. */
const documentReads = [
  'getAccounts',
  'getAccountBalance',
  'getAccountGroups',
  'getBudgetSuggestions',
  'getCategoryGroups',
  'getCategories',
  'mustTransferCategories',
  'getTransactions',
  'runRules',
  'testRules',
  'getPayees',
  'getCommonPayees',
  'getTags',
  'getNote',
  'getNotes',
  'getRules',
  'getPayeeRules',
  'getRuleMatches',
  'previewRule',
  'getSchedules',
  'getScheduleDates',
  'discoverSchedules',
  'getCustomReports',
  'getDashboardPages',
  'getDashboardWidgets',
  'getFilters',
] as const satisfies (keyof BudgetSource)[];

type DocumentReads = Pick<BudgetSource, (typeof documentReads)[number]>;

/** The same rows and the same code as the sample, so every screen reads alike. */
export function answerFromDocument(store: DocumentStore): DocumentReads {
  const source = createDocumentSource(store);
  return Object.fromEntries(
    documentReads.map(name => [name, source[name]]),
  ) as DocumentReads;
}
