import type { AccountSource } from '../../source/accounts';
import {
  createId,
  moveBefore,
  removeById,
  requireFreeName,
  updateById,
} from '../collections';
import type { DocumentStore } from '../DocumentStore';

type AccountGroupSource = Pick<
  AccountSource,
  | 'getAccountGroups'
  | 'createAccountGroup'
  | 'updateAccountGroup'
  | 'deleteAccountGroup'
  | 'moveAccountGroup'
>;

export function createAccountGroupSource(
  store: DocumentStore,
): AccountGroupSource {
  return {
    async getAccountGroups() {
      return [...store.document.accountGroups];
    },

    async createAccountGroup({ name }) {
      const id = createId();
      store.update(({ accountGroups, ...document }) => ({
        ...document,
        accountGroups: [
          ...accountGroups,
          { id, name: requireFreeName(name, accountGroups, 'account group') },
        ],
      }));
      return id;
    },

    async updateAccountGroup(id, { name }) {
      if (name === undefined) return;
      store.update(document => {
        const { accountGroups } = document;
        const others = accountGroups.filter(group => group.id !== id);
        return {
          ...document,
          accountGroups: updateById(accountGroups, id, {
            name: requireFreeName(name, others, 'account group'),
          }),
        };
      });
    },

    async deleteAccountGroup(id) {
      store.update(document => ({
        ...document,
        accountGroups: removeById(document.accountGroups, id),
        accounts: document.accounts.map(account =>
          account.account_group_id === id
            ? { ...account, account_group_id: null }
            : account,
        ),
      }));
    },

    async moveAccountGroup(id, targetId) {
      store.update(document => ({
        ...document,
        accountGroups: moveBefore(document.accountGroups, id, targetId),
      }));
    },
  };
}
