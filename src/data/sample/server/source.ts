import { BudgetSourceError } from '../../BudgetSourceError';
import type { ServerSource } from '../../source/server';
import { describeSyncProblem } from '../../sync/syncProblem';
import type { AuthMethod } from '../../types';
import { createId } from '../collections';
import type { DocumentStore } from '../DocumentStore';
import type { Device } from '../files/Device';

const VERSION = '26.12.0';

type ServerSourceOptions = {
  store: DocumentStore;
  device: Device;
  now: () => number;
};

/** Nobody else asks for it, so any is right. It is not kept, only looked at. */
function requirePassword(password: string): void {
  if (password === '') {
    throw new BudgetSourceError('invalid-value', 'A password is needed');
  }
}

export function createServerSource({
  store,
  device,
  now,
}: ServerSourceOptions): ServerSource {
  const changed = () => store.notify(new Set(['files', 'server']));
  const signedIn = () => {
    const server = device.requireServer();
    device.setServer({ ...server, signedIn: true });
    const file = device.openFile;
    if (file?.syncProblem === 'token-expired') {
      device.matchServerCopy(file, now());
    }
    changed();
  };
  const replaceServerCopy = () => {
    device.requireServer();
    device.matchServerCopy(device.requireOpenFile(), now());
    changed();
  };

  return {
    async sync() {
      const file = device.openFile;
      if (!file?.cloudFileId || !device.server) return;
      device.requireServer();
      if (file.syncProblem === 'network' || device.canSync(file)) {
        device.matchServerCopy(file, now());
      }
      changed();
    },

    async getServerVersion() {
      const { server } = device;
      return server?.isReachable ? server.version : null;
    },

    async getSyncStatus() {
      const file = device.openFile;
      const { server } = device;
      if (!file?.cloudFileId || !server) return { state: 'local' };
      const { lastSyncedAt } = file;
      if (!server.isReachable) return { state: 'offline', lastSyncedAt };
      const type =
        file.syncProblem ??
        (server.signedIn ? null : 'token-expired') ??
        (server.url === file.serverUrl ? null : 'file-not-found');
      return type
        ? { state: 'error', lastSyncedAt, problem: describeSyncProblem(type) }
        : { state: 'synced', lastSyncedAt };
    },

    async getServerStatus() {
      const { server } = device;
      if (!server) return { state: 'none' };
      const { url, version, hasPassword, hasOpenId, isReachable } = server;
      const authMethods: AuthMethod[] = [];
      if (hasPassword) authMethods.push('password');
      if (hasOpenId) authMethods.push('openid');
      if (!isReachable) return { state: 'offline', url };
      return {
        state: 'online',
        url,
        version,
        hasPassword,
        signedIn: server.signedIn,
        authMethods,
      };
    },

    async setServer(url) {
      if (url !== null && url !== device.demoServer) {
        throw new BudgetSourceError('not-supported', 'It is not a real server');
      }
      if (url !== (device.server?.url ?? null)) {
        device.setServer(
          url === null
            ? null
            : {
                url,
                version: VERSION,
                isReachable: true,
                hasPassword: false,
                hasOpenId: false,
                signedIn: false,
              },
        );
      }
      changed();
    },

    async createPassword(password) {
      const server = device.requireServer();
      if (server.hasPassword) {
        throw new BudgetSourceError(
          'not-supported',
          'The server has a password already',
        );
      }
      requirePassword(password);
      device.setServer({ ...server, hasPassword: true });
      signedIn();
    },

    async signIn(password) {
      device.requireServer();
      requirePassword(password);
      signedIn();
    },

    async signInWithOpenId() {
      if (!device.requireServer().hasOpenId) {
        throw new BudgetSourceError(
          'not-supported',
          'The server does not offer OpenID',
        );
      }
      signedIn();
    },

    async signOut() {
      const { server } = device;
      if (server) device.setServer({ ...server, signedIn: false });
      changed();
    },

    async changePassword(password) {
      device.requireServer();
      requirePassword(password);
    },

    async getAppVersion() {
      return { current: VERSION, latest: VERSION };
    },

    async getEncryptionStatus() {
      const { encryptKeyId: keyId = null, hasKey = false } =
        device.openFile ?? {};
      if (!keyId) return { state: 'off' };
      return { state: hasKey ? 'unlocked' : 'locked', keyId };
    },

    async createEncryptionKey(password) {
      device.requireServer();
      requirePassword(password);
      const keyId = createId();
      const file = device.updateFile(device.requireOpenFile(), {
        encryptKeyId: keyId,
        hasKey: true,
      });
      device.matchServerCopy(file, now());
      changed();
    },

    async unlockEncryption(password) {
      const open = device.requireOpenFile();
      if (!open.encryptKeyId) return;
      requirePassword(password);
      const file = device.updateFile(open, { hasKey: true });
      device.matchServerCopy(file, now());
      changed();
    },

    async uploadBudget() {
      const { url } = device.requireServer();
      const file = device.updateFile(device.requireOpenFile(), {
        cloudFileId: createId(),
        groupId: createId(),
        serverUrl: url,
      });
      device.matchServerCopy(file, now());
      changed();
    },

    async repairSync() {
      replaceServerCopy();
    },

    async resetSync() {
      replaceServerCopy();
    },

    async revertToServer() {
      device.requireServer();
      const file = device.requireOpenFile();
      const document = device.readServerCopy(file);
      device.matchServerCopy(file, now());
      device.saveDocument(document);
      store.replace(document);
      changed();
    },
  };
}
