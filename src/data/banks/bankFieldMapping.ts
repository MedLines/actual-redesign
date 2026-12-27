import type { BankFieldMapping, BankFields } from '../types';

/** What each field can be filled with. The first one is used until chosen. */
export const bankFieldChoices = {
  date: ['date', 'bookingDate', 'valueDate'],
  payee: ['payeeName', 'remittanceInformationUnstructured'],
  notes: ['notes', 'remittanceInformationUnstructured'],
} as const satisfies Record<keyof BankFields, readonly string[]>;

const defaultFields: BankFields = {
  date: bankFieldChoices.date[0],
  payee: bankFieldChoices.payee[0],
  notes: bankFieldChoices.notes[0],
};

function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function valueOf(holder: unknown, key: string): unknown {
  return typeof holder === 'object' && holder !== null
    ? new Map<string, unknown>(Object.entries(holder)).get(key)
    : undefined;
}

function readFields(saved: unknown): BankFields {
  const read = (field: keyof BankFields) => {
    const value = valueOf(saved, field);
    return typeof value === 'string' ? value : defaultFields[field];
  };
  return { date: read('date'), payee: read('payee'), notes: read('notes') };
}

/**
 * Reads the preference `custom-sync-mappings-<account>`, which is written with
 * `JSON.stringify`. What is missing or cannot be read has its default.
 */
export function readBankFieldMapping(text?: string): BankFieldMapping {
  const saved = parse(text ?? '');
  return {
    payment: readFields(valueOf(saved, 'payment')),
    deposit: readFields(valueOf(saved, 'deposit')),
  };
}
