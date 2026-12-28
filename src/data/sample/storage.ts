/** Raise it when a stored budget can no longer be read. */
const VERSION = 1;

/** Keeps values by name. `null` when there is none, or none that can be read. */
export interface SampleStorage {
  read<Value>(name: string): Value | null;
  write(name: string, value: unknown): void;
  remove(name: string): void;
  /** Takes everything away but what `isKept` names. */
  clear(isKept?: (name: string) => boolean): void;
  /** `false` while something written here would be gone after a reload. */
  isSaved(): boolean;
  /** Tells which value another tab wrote or removed. Returns how to stop. */
  subscribe(listener: (name: string) => void): () => void;
}

export function createMemoryStorage(): SampleStorage {
  const values = new Map<string, string>();
  return {
    read: name => parse(values.get(name)),
    write: (name, value) => void values.set(name, JSON.stringify(value)),
    remove: name => void values.delete(name),
    clear(isKept = () => false) {
      for (const name of values.keys()) if (!isKept(name)) values.delete(name);
    },
    isSaved: () => true,
    subscribe: () => () => undefined,
  };
}

/**
 * Keeps values in the browser. When it refuses, because it is full or switched
 * off, they last until the page is closed and `isSaved` says so.
 */
export function createBrowserStorage(
  prefix: string,
  browserStorage: () => Storage = () => window.localStorage,
): SampleStorage {
  const keyStart = `${prefix}/v${VERSION}/`;
  /** What the browser refused, as text by name. */
  const unsaved = new Map<string, string>();
  const save = (name: string, text: string) => {
    try {
      browserStorage().setItem(keyStart + name, text);
      unsaved.delete(name);
    } catch {
      unsaved.set(name, text);
    }
  };
  return {
    read<Value>(name: string) {
      const text = unsaved.get(name);
      if (text !== undefined) return parse<Value>(text);
      try {
        return parse<Value>(browserStorage().getItem(keyStart + name));
      } catch {
        return null;
      }
    },
    write: (name, value) => save(name, JSON.stringify(value)),
    remove(name) {
      unsaved.delete(name);
      try {
        browserStorage().removeItem(keyStart + name);
      } catch {
        // There is nothing to remove where nothing could be written.
      }
      // What did not fit before may have room now.
      for (const [other, text] of unsaved) save(other, text);
    },
    clear(isKept = () => false) {
      for (const name of unsaved.keys()) {
        if (!isKept(name)) unsaved.delete(name);
      }
      const isKeptKey = (key: string) =>
        key.startsWith(keyStart) && isKept(key.slice(keyStart.length));
      try {
        const storage = browserStorage();
        for (const key of Object.keys(storage)) {
          if (key.startsWith(`${prefix}/`) && !isKeptKey(key)) {
            storage.removeItem(key);
          }
        }
      } catch {
        // The same as for one value.
      }
    },
    isSaved: () => unsaved.size === 0,
    subscribe(listener) {
      const onStorage = ({ key }: StorageEvent) => {
        if (!key?.startsWith(keyStart)) return;
        const name = key.slice(keyStart.length);
        unsaved.delete(name);
        listener(name);
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    },
  };
}

function parse<Value>(text: string | null | undefined): Value | null {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
