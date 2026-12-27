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

  it('asks before it deletes a budget that is nowhere else', async () => {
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
    expect(dialog.textContent).toContain('It is only on this device.');
    expect(await source.getBudgets()).toHaveLength(4);
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await waitFor(async () => {
      expect(await source.getBudgets()).toHaveLength(3);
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
    await source.setServer('https://new.example');
    await router.navigate(paths.login());
    await screen.findByRole('heading', { name: 'Set a password' });
    expect(
      screen.queryByRole('button', { name: 'Sign in with OpenID' }),
    ).toBeNull();
  });
});
