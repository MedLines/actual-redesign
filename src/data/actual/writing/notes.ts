import { compareRows } from './compareRows';
import { writeTransactions } from './transactionRows';
import type { Writes } from './writes';

export const noteWrites = {
  updateNote: {
    run: async ({ send, after }, id) => {
      await send('notes-save-undoable', { id, note: after.notes[id] ?? '' });
    },
  },
  createTag: {
    waits: true,
    run: async ({ send, before, after }) => {
      const [created] = compareRows(before.tags, after.tags).added;
      if (!created) return;
      const { tag, color, description, hidden } = created;
      const { id } = await send('tags-create', { tag, color, description });
      if (hidden) await send('tags-update', { id, hidden });
      return id;
    },
  },
  updateTag: {
    run: async change => {
      const { send, before, after } = change;
      for (const tag of compareRows(before.tags, after.tags).updated) {
        await send('tags-update', tag);
      }
      await writeTransactions(change);
    },
  },
  deleteTag: {
    run: async ({ send }, id) => {
      await send('tags-delete', { id });
    },
  },
  mergeTags: {
    run: async change => {
      const { send, before, after } = change;
      const { deleted } = compareRows(before.tags, after.tags);
      if (deleted.length === 0) return;
      const ids = deleted.map(({ id }) => id);
      await send('tags-delete-all', ids);
      await writeTransactions(change);
    },
  },
  discoverTags: {
    waits: true,
    run: async ({ send, before, after }) => {
      const found = [];
      for (const tag of compareRows(before.tags, after.tags).added) {
        const { id } = await send('tags-create', {
          ...{ tag: tag.tag, color: tag.color },
          description: tag.description,
        });
        found.push({ ...tag, id });
      }
      return found;
    },
  },
} satisfies Writes;
