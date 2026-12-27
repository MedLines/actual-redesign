import { BudgetSourceError } from '../../BudgetSourceError';

/**
 * Passwords that were set since the page opened. They are never stored, so any
 * password is right for something that was set up before.
 */
export class Passwords {
  #known = new Map<string, string>();

  set(name: string, password: string): void {
    if (password === '') {
      throw new BudgetSourceError('invalid-value', 'A password is needed');
    }
    this.#known.set(name, password);
  }

  check(name: string, password: string): void {
    const known = this.#known.get(name);
    if (password === '' || (known !== undefined && known !== password)) {
      throw new BudgetSourceError(
        'wrong-password',
        'This is not the right password',
      );
    }
  }

  forgetAll(): void {
    this.#known.clear();
  }

  forget(name: string): void {
    this.#known.delete(name);
  }
}
