import type { SampleStorage } from '../sample/storage';
import type { BudgetFile } from '../types';

/** `fileId` is what Actual itself calls the budget. */
export type KnownBudget = {
  id: string;
  name: string;
  fileId?: string;
  /** Has changes that the file it came from does not have. */
  isChanged?: boolean;
  /** A newer copy took its place. It goes once no tab has it open. */
  isReplaced?: boolean;
};

type KnownBudgets = {
  /** The one to open when a page starts. */
  openId: string | null;
  budgets: KnownBudget[];
  /** The browser may hold budgets that are not in the list. */
  hasLeftovers?: boolean;
};

const STATE = 'budgets';
const none: KnownBudgets = { openId: null, budgets: [] };

export function toBudgetFile({ id, name }: KnownBudget) {
  return {
    ...{ id, name },
    cloudFileId: null,
    groupId: null,
    encryptKeyId: null,
    hasKey: false,
    owner: null,
    usersWithAccess: [],
    state: 'from-actual',
  } satisfies BudgetFile;
}

/** The name itself, or with the first number that no other one has. */
export function freeName(name: string, budgets: readonly KnownBudget[]) {
  let free = name;
  for (let count = 2; budgets.some(file => file.name === free); count++) {
    free = `${name} ${count}`;
  }
  return free;
}

/** Remembers which budgets are here, so the engine only starts when one is opened. */
export function createKnownBudgets(storage: SampleStorage) {
  const known = () => storage.read<KnownBudgets>(STATE) ?? none;
  return {
    get openId() {
      return known().openId;
    },
    /** Without the ones that only wait to be removed. */
    get all() {
      return known().budgets.filter(({ isReplaced }) => !isReplaced);
    },
    get hasLeftovers() {
      return known().hasLeftovers ?? false;
    },
    find: (id: string | null) => known().budgets.find(file => file.id === id),
    /** Has it stay. Another tab may have replaced it, as it had no changes then. */
    markChanged({ id, name, fileId }: KnownBudget): void {
      const { budgets } = known();
      const listed = budgets.find(file => file.id === id);
      if (listed?.isChanged && !listed.isReplaced) return;
      const others = budgets.filter(file => file.id !== id);
      const shown = others.filter(({ isReplaced }) => !isReplaced);
      const kept = { id, name: freeName(name, shown), fileId, isChanged: true };
      storage.write(STATE, {
        ...known(),
        budgets: listed
          ? budgets.map(file => (file === listed ? kept : file))
          : [...budgets, kept],
      });
    },
    /** Leaves the ones that wait to be removed as they are. */
    remember({ budgets, ...fields }: Partial<KnownBudgets>): void {
      const now = known();
      const given = new Set(budgets?.map(({ id }) => id));
      const waiting = now.budgets.filter(
        ({ id, isReplaced }) => isReplaced && !given.has(id),
      );
      storage.write(STATE, {
        ...now,
        ...fields,
        budgets: budgets ? [...waiting, ...budgets] : now.budgets,
      });
    },
    /** Forgets the ones that the browser does not have anymore. */
    forgetRemoved(ids: ReadonlySet<string>): void {
      const now = known();
      storage.write(STATE, {
        ...now,
        budgets: now.budgets.filter(
          ({ id, isReplaced }) => !isReplaced || ids.has(id),
        ),
      });
    },
  };
}
