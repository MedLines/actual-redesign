import type { BudgetSource, DataKind } from '../BudgetSource';

/**
 * A question to the budget. `kinds` says which changes make the answer old.
 * A question may be built on others by asking them through `reads`.
 */
export type SourceQuery<Data> = {
  key: readonly unknown[];
  kinds: readonly DataKind[];
  read: (source: BudgetSource, reads: ReadCache) => Promise<Data>;
};

type Entry = { kinds: readonly DataKind[]; answer: Promise<unknown> };

/** Asks the source each question once, until something it depends on changes. */
export class ReadCache {
  readonly #source: BudgetSource;
  readonly #entries = new Map<string, Entry>();

  constructor(source: BudgetSource) {
    this.#source = source;
  }

  get<Data>(query: SourceQuery<Data>): Promise<Data> {
    const key = JSON.stringify(query.key);
    const known = this.#entries.get(key);
    // A key always belongs to one question, so the answer has its type.
    if (known) return known.answer as Promise<Data>;
    const answer = query.read(this.#source, this);
    const entry = { kinds: query.kinds, answer };
    this.#entries.set(key, entry);
    answer.catch(() => {
      if (this.#entries.get(key) === entry) this.#entries.delete(key);
    });
    return answer;
  }

  forget(changed: ReadonlySet<DataKind>): void {
    for (const [key, { kinds }] of this.#entries) {
      if (kinds.some(kind => changed.has(kind))) this.#entries.delete(key);
    }
  }
}
