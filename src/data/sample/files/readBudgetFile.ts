import type { ImportSourceType } from '../../types';

import { countContents, readArchive } from './archive';
import type { BudgetContents } from './BudgetContents';
import { importYnab4 } from './ynab4/importYnab4';
import { importYnab5 } from './ynab5/importYnab5';

type BudgetFileOptions = {
  type: ImportSourceType;
  filename: string;
  today: string;
};

export async function readBudgetFile(
  input: Uint8Array,
  { type, filename, today }: BudgetFileOptions,
): Promise<BudgetContents> {
  switch (type) {
    case 'actual': {
      const { name, document } = await readArchive(input, filename);
      return { name, document, counts: countContents(document), leftOut: [] };
    }
    case 'ynab4':
      return importYnab4(input, filename, today);
    case 'ynab5':
      return importYnab5(input, filename, today);
  }
}
