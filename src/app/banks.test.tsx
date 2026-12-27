import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { openApp } from './testing/openApp';

import { paths } from '@/navigation';

afterEach(cleanup);

describe('the banks', () => {
  it('claims nothing is up to date without a server', async () => {
    openApp(paths.banks(), { server: 'none' });
    await screen.findByText('Bank sync needs a server');
    expect(screen.queryByText('Up to date')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sync all' })).toBeNull();
  });

  it('goes from a country to a linked account', async () => {
    const { user, source } = openApp(paths.banks());
    const [link] = await screen.findAllByRole('button', { name: 'Link' });
    if (link) await user.click(link);
    await user.click(await screen.findByRole('button', { name: /GoCardless/ }));
    await user.click(await screen.findByRole('button', { name: /Country/ }));
    await user.click(await screen.findByRole('option', { name: 'Germany' }));
    await user.click(
      await screen.findByRole('button', { name: /Harbour Savings/ }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Continue to the bank' }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Link 1 account' }),
    );
    await waitFor(async () => {
      const accounts = await source.getAccounts();
      expect(accounts.find(({ name }) => name === 'Savings')).toMatchObject({
        account_sync_source: 'goCardless',
        bankName: 'Harbour Savings',
      });
    });
  });
});
