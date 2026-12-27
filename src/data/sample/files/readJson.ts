import { BudgetSourceError } from '../../BudgetSourceError';

export function invalidFile(): BudgetSourceError {
  return new BudgetSourceError('invalid-file', 'There is no budget in here');
}

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

export function isListOfObjects(value: unknown): value is object[] {
  return Array.isArray(value) && value.every(isObject);
}

export function readJsonObject(bytes: Uint8Array): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (isObject(value)) return { ...value };
  } catch {
    // Text that is not JSON is refused like JSON that is not an object.
  }
  throw invalidFile();
}
