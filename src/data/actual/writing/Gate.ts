/** Holds new changes back while something has to finish first. */
export class Gate {
  readonly #works = new Set<Promise<unknown>>();

  /** What to wait for, if there is anything. Look again after it. */
  get closed(): Promise<unknown> | undefined {
    return this.#works.values().next().value;
  }

  async closeFor<Result>(work: Promise<Result>): Promise<Result> {
    const settled = work.catch(() => undefined);
    this.#works.add(settled);
    try {
      return await work;
    } finally {
      this.#works.delete(settled);
    }
  }
}
