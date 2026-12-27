import type { NoteSource, TagSource } from '../source/payees';
import { mergeTagInText, renameTagInText, tagsInText } from '../tags/tagText';
import type { Note, Tag } from '../types';

import {
  createId,
  findById,
  removeById,
  requireFreeName,
  updateById,
} from './collections';
import type { BudgetDocument } from './document';
import type { DocumentStore } from './DocumentStore';

function freeTagName(
  tags: readonly Tag[],
  name: string,
  currentId?: string,
): string {
  // Unlike other names, #Work and #work are two tags.
  const plain = name.replace(/^#+/, '').replace(/[\s#]+/g, '-');
  const others = tags
    .filter(({ id, tag }) => id !== currentId && tag === plain)
    .map(({ tag }) => ({ name: tag }));
  return requireFreeName(plain, others, 'tag');
}

function newTag(tag: string, fields: Partial<Tag> = {}): Tag {
  return {
    id: createId(),
    color: null,
    description: null,
    hidden: false,
    ...fields,
    tag,
  };
}

function changeNotes(
  document: BudgetDocument,
  change: (notes: string) => string,
): BudgetDocument {
  return {
    ...document,
    transactions: document.transactions.map(transaction => {
      const { notes } = transaction;
      const changed = notes && change(notes);
      return changed === notes
        ? transaction
        : { ...transaction, notes: changed };
    }),
  };
}

function mergeTags(
  document: BudgetDocument,
  targetId: string,
  mergeIds: readonly string[],
): BudgetDocument {
  const { tag: target } = findById(document.tags, targetId);
  return mergeIds
    .filter(id => id !== targetId)
    .reduce((merged, id) => {
      const { tag } = findById(merged.tags, id);
      return changeNotes(
        { ...merged, tags: removeById(merged.tags, id) },
        notes => mergeTagInText(notes, tag, target),
      );
    }, document);
}

export function createTagSource(store: DocumentStore): TagSource {
  return {
    async getTags() {
      return [...store.document.tags];
    },

    async createTag({ tag, ...fields }) {
      const created = newTag(freeTagName(store.document.tags, tag), fields);
      store.update(document => ({
        ...document,
        tags: [...document.tags, created],
      }));
      return created.id;
    },

    async updateTag(id, fields) {
      store.update(document => {
        const { tag: oldTag } = findById(document.tags, id);
        const tag =
          fields.tag === undefined
            ? oldTag
            : freeTagName(document.tags, fields.tag, id);
        const updated = {
          ...document,
          tags: updateById(document.tags, id, { ...fields, tag }),
        };
        return tag === oldTag
          ? updated
          : changeNotes(updated, notes => renameTagInText(notes, oldTag, tag));
      });
    },

    async deleteTag(id) {
      store.update(document => ({
        ...document,
        tags: removeById(document.tags, id),
      }));
    },

    async mergeTags(targetId, mergeIds) {
      store.update(document => mergeTags(document, targetId, mergeIds));
    },

    async discoverTags() {
      const known = new Set(store.document.tags.map(({ tag }) => tag));
      const found = new Set(
        store.document.transactions.flatMap(({ notes }) => tagsInText(notes)),
      );
      const added = [...found]
        .filter(tag => !known.has(tag))
        .sort()
        .map(tag => newTag(tag));
      if (added.length > 0) {
        store.update(document => ({
          ...document,
          tags: [...document.tags, ...added],
        }));
      }
      return added;
    },
  };
}

export function createNoteSource(store: DocumentStore): NoteSource {
  const toNote = (id: string, note: string): Note => ({ id, note });

  return {
    async getNote(id) {
      const note = store.document.notes[id];
      return note === undefined ? null : toNote(id, note);
    },

    async getNotes() {
      return Object.entries(store.document.notes).map(([id, note]) =>
        toNote(id, note),
      );
    },

    async updateNote(id, note) {
      store.update(document => {
        const { [id]: _previous, ...others } = document.notes;
        return {
          ...document,
          notes: note.trim() === '' ? others : { ...others, [id]: note },
        };
      });
    },
  };
}
