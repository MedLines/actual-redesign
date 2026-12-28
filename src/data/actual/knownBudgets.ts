import { createMemoryStorage, type SampleStorage } from '../sample/storage';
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
  /** The one to open when a new tab starts. */
  openId: string | null;
  budgets: KnownBudget[];
  /** The browser may hold budgets that are not in the list. */
  hasLeftovers?: boolean;
};

/** What this tab had open, which can be none. */
type OwnBudget = { id: string | null };

const STATE = 'budgets';
const OWN = 'open';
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
export function createKnownBudgets(
  storage: SampleStorage,
  /** Lasts as long as the tab, so a reload opens what was open there. */
  tabStorage: SampleStorage = createMemoryStorage(),
) {
  const known = () => storage.read<KnownBudgets>(STATE) ?? none;
  const isHere = (id: string) =>
    known().budgets.some(file => file.id === id && !file.isReplaced);
  return {
    /** The one to open when this page starts. */
    get openId() {
      const own = tabStorage.read<OwnBudget>(OWN);
      if (own && (own.id === null || isHere(own.id))) return own.id;
      return known().openId;
    },
    setOpen(id: string): void {
      tabStorage.write(OWN, { id } satisfies OwnBudget);
      this.remember({ openId: id });
    },
    /** Opens none of them here again. Other tabs only when `id` is over. */
    setClosed(id: string | null): void {
      tabStorage.write(OWN, { id: null } satisfies OwnBudget);
      if (id !== null && known().openId === id) this.remember({ openId: null });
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
    /**
     * Adds one that was brought in. Two copies of one budget would look the same,
     * so it takes the place of an older one, unless that has work in it.
     */
    add({ id, name: ownName, fileId }: KnownBudget) {
      const { budgets } = known();
      const before = budgets.filter(({ isReplaced }) => !isReplaced);
      const isSame = (file: KnownBudget) =>
        fileId !== undefined && file.fileId === fileId;
      const isLeft = (file: KnownBudget) => !isSame(file) || file.isChanged;
      const others = before.filter(isLeft);
      const file = { id, name: freeName(ownName, others), fileId };
      this.remember({
        budgets: [
          ...before.map(old =>
            isLeft(old) ? old : { ...old, isReplaced: true },
          ),
          file,
        ],
      });
      return {
        ...{ file, before },
        hasReplaced: others.length < before.length,
        hasKept: others.some(isSame),
      };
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
