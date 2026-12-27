import type { Payee } from '../../types';
import { createId } from '../collections';
import type { BudgetDocument } from '../document';
import { namedPayees } from '../lookups';

/** Finds payees by name, and makes the missing ones when they get used. */
export class PayeeNames {
  readonly #idByName: Map<string, string>;
  readonly #nameById: Map<string, string>;
  readonly #missing = new Map<string, Payee>();

  constructor(document: BudgetDocument) {
    const named = namedPayees(document);
    this.#idByName = new Map(
      named.map(({ id, name }) => [name.toLowerCase(), id]),
    );
    this.#nameById = new Map(named.map(({ id, name }) => [id, name]));
  }

  idFor(name: string | null | undefined): string | null {
    const trimmed = name?.trim();
    if (!trimmed) return null;
    const key = trimmed.toLowerCase();
    const existing = this.#idByName.get(key);
    if (existing) return existing;
    const payee: Payee = {
      id: createId(),
      name: trimmed,
      transfer_acct: null,
      favorite: false,
      learn_categories: true,
    };
    this.#idByName.set(key, payee.id);
    this.#missing.set(payee.id, payee);
    return payee.id;
  }

  /** The name of a payee, also of one that is still to be made. */
  nameOf(id: string | null): string | null {
    const key = id ?? '';
    return this.#nameById.get(key) ?? this.#missing.get(key)?.name ?? null;
  }

  /** Whether the payee was not there yet. */
  isMissing(id: string | null): boolean {
    return this.#missing.has(id ?? '');
  }

  /** For rules, which compare the name of a payee before it is made. */
  addAll(document: BudgetDocument): BudgetDocument {
    return this.addUsed(document, this.#missing.keys());
  }

  /** Adds the new payees among `usedIds` to the document. */
  addUsed(
    document: BudgetDocument,
    usedIds: Iterable<string | null>,
  ): BudgetDocument {
    const used = [...new Set(usedIds)]
      .map(id => this.#missing.get(id ?? ''))
      .filter(payee => payee !== undefined);
    return used.length === 0
      ? document
      : { ...document, payees: [...document.payees, ...used] };
  }
}
