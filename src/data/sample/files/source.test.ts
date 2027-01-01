import { describe, expect, it } from 'vitest';

import {
  createMemoryStorage,
  createSampleBudgetSource,
  type SampleBudgetSourceOptions,
} from '..';
import { readZip } from '../../zip';
import { createBrowserStorage } from '../storage';

/** Made by another program. Holds `budget ` twenty times. */
const compressedZip =
  'UEsDBBQAAAAIAAUGm130uzA7DAAAAIwAAAAFAAAAYS50eHRLKk1JTy1RSBoMFABQSwECFAMUAAAACAAFBptd9LswOwwAAACMAAAABQAAAAAAAAAAAAAAgAEAAAAAYS50eHRQSwUGAAAAAAEAAQAzAAAALwAAAAAA';

const open = (options: SampleBudgetSourceOptions = {}) =>
  createSampleBudgetSource({ storage: createMemoryStorage(), ...options });

describe('budget files', () => {
  it('keeps every change after a reload', async () => {
    const storage = createMemoryStorage();
    const before = open({ storage });
    await before.setBudgetAmount('2026-12', 'groceries', 55000);
    await before.setPreference('numberFormat', 'space-comma');
    await before.setDevicePreferences({ theme: 'dark' });
    await before.renameBudget('open-budget', 'Our home');

    const after = open({ storage });
    const month = await after.getBudgetMonth('2026-12');
    expect(month.totalBudgeted).toBe(-346330);
    expect((await after.getPreferences()).numberFormat).toBe('space-comma');
    expect((await after.getDevicePreferences()).theme).toBe('dark');
    expect((await after.getCurrentBudget())?.name).toBe('Our home');
    expect(await after.getTransactions()).toEqual(
      await before.getTransactions(),
    );
  });

  it('starts the sample again', async () => {
    const source = open();
    const before = await source.getTransactions();
    await source.setServer(null);
    await source.setDevicePreferences({ theme: 'dark' });
    await source.addTransactions('checking', [
      { date: '2026-12-26', amount: -100 },
    ]);
    await source.resetSample?.();
    expect(await source.getTransactions()).toHaveLength(before.length);
    expect((await source.getDevicePreferences()).theme).toBe('light');
    expect((await source.getServerStatus()).state).toBe('online');
    expect((await source.getUndoState()).canUndo).toBe(false);
  });

  it('keeps the budgets that someone made when the sample starts again', async () => {
    const source = open();
    const id = await source.createBudget({ name: 'Ours' });
    await source.setPreference('numberFormat', 'space-comma');
    await source.createBackup();
    await source.resetSample?.();
    expect((await source.getCurrentBudget())?.name).toBe('Home');
    expect(await source.getBackups(id)).toHaveLength(1);
    await source.loadBudget(id);
    expect((await source.getPreferences()).numberFormat).toBe('space-comma');
  });

  it('never puts a budget that someone made on the made-up server', async () => {
    const source = open();
    await source.createBudget({ name: 'Ours' });
    expect(await source.getCurrentBudget()).toMatchObject({
      state: 'local',
      isSample: false,
    });
    expect((await source.getSyncStatus()).state).toBe('local');
  });

  it('reads a budget that someone made on the real day, and the sample on its own', async () => {
    const storage = createMemoryStorage();
    const source = open({ storage, today: '2027-03-04' });
    expect(source.today()).toBe('2026-12-26');
    await source.createBudget({ name: 'Ours' });
    expect(source.today()).toBe('2027-03-04');
    expect(await source.getBudgetMonths()).toContain('2027-03');

    const later = open({ storage, today: '2027-04-01' });
    expect(later.today()).toBe('2027-04-01');
    await later.duplicateBudget('open-budget', 'Home copy');
    await later.loadBudget('open-budget');
    expect(later.today()).toBe('2026-12-26');
  });

  it('leaves the made-up banks out of a copy of the sample', async () => {
    const source = open();
    const linked = async () =>
      (await source.getAccounts()).filter(
        ({ account_sync_source, bank_sync_status }) =>
          account_sync_source !== null || bank_sync_status !== null,
      );
    expect(source.hasBanks()).toBe(true);
    expect(await linked()).not.toHaveLength(0);

    const copy = await source.duplicateBudget('open-budget', 'Home copy');
    await source.loadBudget(copy);
    expect(source.hasBanks()).toBe(false);
    expect(await linked()).toHaveLength(0);

    await source.loadBudget('open-budget');
    expect(await linked()).not.toHaveLength(0);
  });

  it('takes back what an earlier version kept of a server', async () => {
    const storage = createMemoryStorage();
    const before = open({ storage });
    await before.createBudget({ name: 'Ours' });
    const state = storage.read<{ files: object[]; server: object }>(
      'device-state',
    );
    storage.write('device-state', {
      ...state,
      files: state?.files.map(file =>
        'readOn' in file && file.readOn
          ? { ...file, readOn: undefined }
          : { ...file, cloudFileId: 'ours', serverUrl: 'https://real.example' },
      ),
      server: { ...state?.server, url: 'https://real.example' },
    });
    const after = open({ storage });
    expect((await after.getCurrentBudget())?.state).toBe('local');
    expect(await after.getServerStatus()).toMatchObject({
      url: 'https://budget.home.example',
    });
    await after.loadBudget('open-budget');
    expect(after.today()).toBe('2026-12-26');
  });

  it('takes back a budget that an earlier version left on the server', async () => {
    const storage = createMemoryStorage();
    const before = open({ storage });
    const id = await before.createBudget({ name: 'Ours' });
    await before.createAccount({ name: 'Joint' }, 500);
    const state = storage.read<{ files: { id: string }[] }>('device-state');
    storage.write('server-ours', storage.read(`budget-${id}`));
    storage.remove(`budget-${id}`);
    storage.write('device-state', {
      ...state,
      openFileId: null,
      files: state?.files.map(file =>
        file.id === id ? { ...file, id: null, cloudFileId: 'ours' } : file,
      ),
    });
    const after = open({ storage });
    const isOurs = ({ name }: { name: string }) => name === 'Ours';
    const file = (await after.getBudgets()).find(isOurs);
    expect(file?.state).toBe('local');
    await after.resetSample?.();
    const again = open({ storage });
    await again.loadBudget((await again.getBudgets()).find(isOurs)?.id ?? '');
    expect((await again.getAccounts()).map(({ name }) => name)).toEqual([
      'Joint',
    ]);
  });

  it('works in memory when the browser refuses to store', async () => {
    const storage = createBrowserStorage('test', () => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    const source = open({ storage });
    await source.setBudgetAmount('2026-12', 'groceries', 1);
    await source.closeBudget();
    await source.loadBudget('open-budget');
    const month = await source.getBudgetMonth('2026-12');
    expect(month.totalBudgeted).toBe(-291331);
  });

  it('exports a budget and imports all of it', async () => {
    // A later day would post what has come due since, as the copy is not a sample.
    const source = open({ today: '2026-12-26' });
    const transactions = await source.getTransactions();
    const file = await source.exportBudget();
    const { name, counts } = await source.importBudget(file, {
      type: 'actual',
      filename: 'home.zip',
    });
    expect(name).toBe('Home 2');
    expect(counts).toEqual({
      accounts: 5,
      categoryGroups: 6,
      categories: 23,
      payees: expect.any(Number),
      transactions: transactions.length,
      budgetMonths: 12,
      rules: 26,
      schedules: 10,
      tags: 7,
    });
    expect(await source.getTransactions()).toEqual(transactions);
    await expect(
      source.importBudget(new Uint8Array([1, 2, 3]), {
        type: 'actual',
        filename: 'photo.png',
      }),
    ).rejects.toMatchObject({ code: 'invalid-file' });
  });

  it('reads zip files that are compressed', async () => {
    const file = Uint8Array.from(atob(compressedZip), character =>
      character.charCodeAt(0),
    );
    const [entry] = await readZip(file);
    expect(entry?.name).toBe('a.txt');
    expect(new TextDecoder().decode(entry?.bytes)).toBe('budget '.repeat(20));
  });

  it('goes back to a backup, and can go back from that', async () => {
    const source = open();
    await source.createBackup();
    await source.setBudgetAmount('2026-12', 'groceries', 0);
    const [backup] = await source.getBackups('open-budget');
    await source.loadBackup(backup?.id ?? '');
    const month = await source.getBudgetMonth('2026-12');
    expect(month.totalBudgeted).toBe(-331730);
    expect(await source.getBackups('open-budget')).toHaveLength(2);
  });

  it('leaves a deleted file on the server and downloads it again', async () => {
    const source = open();
    const states = async () =>
      Object.fromEntries(
        (await source.getBudgets()).map(({ name, state }) => [name, state]),
      );
    expect(await states()).toEqual({
      Home: 'synced',
      'Flat 4, shared': 'synced',
      Studio: 'remote',
      'Trying things out': 'local',
    });
    const file = await source.getCurrentBudget();
    if (!file) throw new Error('No budget is open');
    await source.deleteBudget(file, 'device');
    expect(await source.getCurrentBudget()).toBeNull();
    await expect(
      source.setBudgetAmount('2026-12', 'groceries', 0),
    ).rejects.toMatchObject({ code: 'no-budget-open' });
    expect((await states())['Home']).toBe('remote');
    await source.downloadBudget(file.cloudFileId ?? '');
    expect(await source.getTransactions()).not.toHaveLength(0);
  });
});

describe('the server', () => {
  it('says what fixes a sync problem, and is fine afterwards', async () => {
    const source = open({ syncProblem: 'file-has-reset' });
    await source.setBudgetAmount('2026-12', 'groceries', 0);
    expect(await source.getSyncStatus()).toMatchObject({
      state: 'error',
      problem: { fixes: ['revertToServer', 'resetSync'] },
    });
    await source.revertToServer();
    expect((await source.getSyncStatus()).state).toBe('synced');
    const month = await source.getBudgetMonth('2026-12');
    expect(month.totalBudgeted).toBe(-331730);
  });

  it('can be missing or out of reach', async () => {
    const storage = createMemoryStorage();
    const offline = open({ storage, server: 'offline' });
    expect((await offline.getServerStatus()).state).toBe('offline');
    expect((await offline.getSyncStatus()).state).toBe('offline');
    expect((await open({ storage }).getServerStatus()).state).toBe('online');
    const without = open({ storage, server: 'none' });
    expect((await without.getServerStatus()).state).toBe('none');
  });

  it('asks for a password again after signing out', async () => {
    const source = open();
    await source.signOut();
    expect((await source.getSyncStatus()).state).toBe('error');
    await expect(source.signIn('')).rejects.toMatchObject({
      code: 'invalid-value',
    });
    await source.signIn('anything');
    expect((await source.getSyncStatus()).state).toBe('synced');
    await source.setServer(null);
    expect((await source.getSyncStatus()).state).toBe('local');
  });

  it('signs in with OpenID where the server offers it', async () => {
    const source = open();
    expect(await source.getServerStatus()).toMatchObject({
      authMethods: ['password', 'openid'],
    });
    await source.signOut();
    await source.signInWithOpenId();
    expect(await source.getServerStatus()).toMatchObject({ signedIn: true });

    await expect(source.setServer('https://new.example')).rejects.toMatchObject(
      { code: 'not-supported' },
    );
    await source.setServer(null);
    await source.setServer(source.demoServer());
    expect(await source.getServerStatus()).toMatchObject({ authMethods: [] });
    await source.createPassword('first');
    expect(await source.getServerStatus()).toMatchObject({
      authMethods: ['password'],
      signedIn: true,
    });
    await expect(source.signInWithOpenId()).rejects.toMatchObject({
      code: 'not-supported',
    });
    await expect(
      open({ server: 'offline' }).signInWithOpenId(),
    ).rejects.toMatchObject({ code: 'server-unreachable' });
  });

  it('encrypts with a key', async () => {
    const source = open();
    expect((await source.getEncryptionStatus()).state).toBe('off');
    await source.createEncryptionKey('secret');
    expect((await source.getEncryptionStatus()).state).toBe('unlocked');
  });
});
