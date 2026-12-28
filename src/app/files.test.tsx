import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { openApp } from './testing/openApp';

import { paths } from '@/navigation';

afterEach(cleanup);

describe('the list of budgets', () => {
  it('duplicates a budget under the name that was asked for', async () => {
    const { user, source } = openApp(paths.files());
    await user.click(
      await screen.findByRole('button', {
        name: 'Options for Trying things out',
      }),
    );
    await user.click(
      await screen.findByRole('menuitem', { name: 'Duplicate' }),
    );
    const name = await screen.findByRole('textbox', { name: 'Name' });
    expect(name.getAttribute('value')).toBe('Trying things out copy');
    await user.clear(name);
    await user.type(name, 'Second try');
    await user.click(screen.getByRole('button', { name: 'Duplicate' }));
    await waitFor(async () => {
      const files = await source.getBudgets();
      expect(files.map(file => file.name)).toContain('Second try');
    });
  });

  it('asks before it deletes a budget', async () => {
    const { user, source } = openApp(paths.files());
    await user.click(
      await screen.findByRole('button', {
        name: 'Options for Trying things out',
      }),
    );
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: /^Delete/,
    });
    expect(dialog.textContent).toContain('one of the sample budgets');
    expect(await source.getBudgets()).toHaveLength(4);
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await waitFor(async () => {
      expect(await source.getBudgets()).toHaveLength(3);
    });
  });

  it('gives the sample budgets back once all of them are deleted', async () => {
    const { user, source } = openApp(paths.files());
    await screen.findByRole('button', { name: 'Options for Home' });
    const link = () =>
      screen.queryByRole('button', { name: 'Get the sample budgets back' });
    expect(link()).toBeNull();
    for (const file of await source.getBudgets()) {
      await source.deleteBudget(file, 'both');
    }
    await waitFor(() => expect(link()).not.toBeNull());
    await user.click(link() as HTMLElement);
    await waitFor(async () => {
      expect(await source.getBudgets()).toHaveLength(4);
    });
  });
});

describe('a new budget', () => {
  it('has the method that was chosen and says when a name is taken', async () => {
    const { user, source, router } = openApp(paths.newBudget());
    const name = await screen.findByRole('textbox', { name: 'Name' });
    await user.clear(name);
    await user.type(name, 'Home');
    await user.click(screen.getByRole('radio', { name: /Tracking/ }));
    await user.click(screen.getByRole('button', { name: 'Create budget' }));
    await screen.findByText('This name is already in use. Choose another one.');

    await user.type(name, ' 2');
    await user.click(screen.getByRole('button', { name: 'Create budget' }));
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(paths.budget()),
    );
    expect(await source.getCurrentBudget()).toMatchObject({ name: 'Home 2' });
    expect((await source.getPreferences()).budgetType).toBe('tracking');
    await screen.findByText('Saved only in this browser');
  });

  it('says where a budget is saved before anything is asked', async () => {
    openApp(paths.newBudget());
    await screen.findByText(/^Saved only in this browser\. Keep using Actual/);
    expect(screen.queryByText('Sync to the server')).toBeNull();
  });
});

describe('a budget that someone made', () => {
  const bankSync = () => screen.queryAllByRole('link', { name: 'Bank sync' });

  it('is offered no bank, and the sample is', async () => {
    const { user, source, router } = openApp(paths.accounts());
    await screen.findByRole('link', { name: 'Bank sync' });
    await source.createBudget({ name: 'Ours' });
    await waitFor(() => expect(bankSync()).toEqual([]));

    const [add] = screen.getAllByRole('button', { name: 'Add account' });
    if (add) await user.click(add);
    await screen.findByRole('dialog', { name: 'Add account' });
    expect(screen.queryByText('Link a bank instead')).toBeNull();

    await router.navigate(paths.banks());
    await screen.findByText(/^Bank sync needs a server/);
    expect(screen.queryByText('GoCardless')).toBeNull();

    await source.loadBudget('open-budget');
    await screen.findAllByText('GoCardless');
    expect(bankSync()).not.toEqual([]);
  });
});

describe('encrypting a sample budget', () => {
  it('claims nothing about a server or another device', async () => {
    const { user } = openApp(paths.settings());
    await user.click(
      await screen.findByRole('button', { name: 'Encrypt budget' }),
    );
    const dialog = await screen.findByRole('dialog', {
      name: 'Encrypt budget',
    });
    expect(dialog.textContent).not.toMatch(/server|device/);
    await user.click(
      within(dialog).getByRole('button', { name: 'Encrypt budget' }),
    );
    await screen.findByText('Encryption is on');
    expect(screen.queryByText(/on the server|locked copy/)).toBeNull();
  });
});

describe('the made-up server', () => {
  it('takes no address and no password of anyone', async () => {
    const { user } = openApp(paths.server());
    const address = await screen.findByRole('textbox', {
      name: 'Server address',
    });
    expect(address.hasAttribute('disabled')).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Connect' }));
    const password = await screen.findByLabelText('Password');
    expect(password.hasAttribute('disabled')).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByRole('heading', { name: 'Budgets' });
  });
});

describe('signed out of the made-up server', () => {
  it('has no sync to reset', async () => {
    const { source } = openApp(paths.settings());
    await source.signOut();
    await screen.findByRole('button', { name: 'Reset cache' });
    expect(screen.queryByRole('button', { name: 'Reset sync' })).toBeNull();
  });
});

describe('signing in', () => {
  it('works with OpenID where the server offers it', async () => {
    const { user, source, router } = openApp(paths.login());
    await user.click(
      await screen.findByRole('button', { name: 'Sign in with OpenID' }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(paths.files()),
    );
    expect(await source.getServerStatus()).toMatchObject({ signedIn: true });
  });

  it('asks a new server for its first password only', async () => {
    const { source, router } = openApp(paths.server());
    await source.setServer(null);
    await source.setServer(source.demoServer());
    await router.navigate(paths.login());
    await screen.findByRole('heading', { name: 'Set a password' });
    expect(
      screen.queryByRole('button', { name: 'Sign in with OpenID' }),
    ).toBeNull();
    expect(screen.queryByText(/Everyone who uses it/)).toBeNull();
  });
});
