import type {
  NewPayee,
  NewTag,
  Note,
  Payee,
  PayeeUpdate,
  Tag,
  TagUpdate,
} from '../types';

export interface PayeeSource {
  /** Ordinary payees and one transfer payee for each account. */
  getPayees(): Promise<Payee[]>;
  /** The payees used most in the last twelve weeks. */
  getCommonPayees(): Promise<Payee[]>;
  createPayee(payee: NewPayee): Promise<string>;
  updatePayee(id: string, fields: PayeeUpdate): Promise<void>;
  /** Its transactions stay, without a payee. */
  deletePayee(id: string): Promise<void>;
  /** Moves transactions and rules of `mergeIds` to `targetId`. */
  mergePayees(targetId: string, mergeIds: string[]): Promise<void>;

  // Not in @actual-app/api yet

  /** Makes a rule that turns these imported names into the payee. */
  learnPayeeNames(importedNames: string[], payeeId: string): Promise<void>;
}

export interface TagSource {
  getTags(): Promise<Tag[]>;
  createTag(tag: NewTag): Promise<string>;
  /** A new name is written into every note that uses the old one. */
  updateTag(id: string, fields: TagUpdate): Promise<void>;
  deleteTag(id: string): Promise<void>;

  // Not in @actual-app/api yet

  /** Writes `targetId` in the place of the others in every note. */
  mergeTags(targetId: string, mergeIds: string[]): Promise<void>;
  /** Adds the tags used in notes that are not in the list. */
  discoverTags(): Promise<Tag[]>;
}

export interface NoteSource {
  getNote(id: string): Promise<Note | null>;
  /** An empty text removes the note. */
  updateNote(id: string, note: string): Promise<void>;

  // Not in @actual-app/api yet

  getNotes(): Promise<Note[]>;
}
