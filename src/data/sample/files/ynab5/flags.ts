import type { Tag } from '../../../types';

import type { Ynab5Budget, Ynab5Flag } from './types';

const colors: Record<string, string> = {
  red: '#FF6666',
  orange: '#F57C00',
  yellow: '#FBC02D',
  green: '#689F38',
  blue: '#1976D2',
  purple: '#512DA8',
};

/**
 * YNAB marks a transaction with a coloured flag that may have a name. Here it
 * becomes a tag in the notes. Follows importFlagsAsTags in Actual's
 * packages/loot-core/src/server/importers/ynab5.ts.
 */
export class Flags {
  /** Names that are used for more than one colour. */
  readonly #shared: Set<string>;
  readonly tags: Omit<Tag, 'id' | 'hidden'>[];

  constructor({ transactions, scheduled_transactions }: Ynab5Budget) {
    const flagged = [...transactions, ...scheduled_transactions]
      .filter(({ deleted }) => !deleted)
      .map(({ flag_name, flag_color }) => ({
        name: flag_name?.trim() ?? '',
        color: flag_color?.trim() ?? '',
      }))
      .filter(({ color }) => colors[color] !== undefined);

    const colorByName = new Map<string, string>();
    this.#shared = new Set();
    for (const { name, color } of flagged) {
      const known = colorByName.get(name);
      if (name && known && known !== color) this.#shared.add(name);
      colorByName.set(name, color);
    }
    const colorByTag = new Map(
      flagged.map(({ name, color }) => [this.#tagFor(name, color), color]),
    );
    this.tags = Array.from(colorByTag, ([tag, color]) => ({
      tag,
      color: colors[color] ?? null,
      description: 'Imported from YNAB',
    }));
  }

  #tagFor(name: string, color: string): string {
    if (!name) return color;
    return this.#shared.has(name) ? `${name}-${color}` : name;
  }

  /** The memo with the flag as a tag behind it. */
  notesFor(item: Ynab5Flag & { memo?: string | null }): string | null {
    const tag = this.#tagFor(
      item.flag_name?.trim() ?? '',
      item.flag_color?.trim() ?? '',
    );
    const memo = item.memo?.trim() ?? '';
    return `${memo} ${tag && `#${tag}`}`.trim() || null;
  }
}
