import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { ImportPage } from './ImportPage';

import type { BudgetSource } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

const homeBudget = () =>
  createSampleBudgetSource({ budget: 'home', storage: createMemoryStorage() });

async function upload(user: UserEvent, file: File) {
  await screen.findByRole('button', { name: 'Choose file' });
  const input = document.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) throw new Error('No file input');
  await user.upload(input, file);
}

// A whole page takes a while when the machine is busy.
const PAGE_TEST_TIME = 20_000;

describe('ImportPage', { timeout: PAGE_TEST_TIME }, () => {
  afterEach(cleanup);

  it('imports the lines that are ticked and leaves out the bad one', async () => {
    const user = userEvent.setup();
    const source = homeBudget();
    renderFeature(<ImportPage />, '/import', source);
    const count = async () => (await source.getTransactions('checking')).length;
    const before = await count();

    const sample = await screen.findByRole('button', {
      name: 'Use a sample file',
    });
    await user.click(sample);
    await screen.findByText('Already here, with something to add');
    expect(screen.getByText('No date in “pending”')).toBeTruthy();

    await user.click(screen.getByRole('checkbox', { name: 'Import Canteen' }));
    await user.click(
      await screen.findByRole('button', { name: /^Import 6 and update 3/ }),
    );
    await waitFor(async () => expect(await count()).toBe(before + 6));
  });

  it('goes back to the choice of a file when the account cannot be compared', async () => {
    const user = userEvent.setup();
    const source: BudgetSource = {
      ...homeBudget(),
      importTransactions: () => Promise.reject(new Error('No connection')),
    };
    renderFeature(<ImportPage />, '/import', source);
    await user.click(
      await screen.findByRole('button', { name: 'Use a sample file' }),
    );
    await screen.findByText(/december\.csv could not be compared/);
    expect(screen.getByRole('button', { name: 'Choose file' })).toBeTruthy();
  });

  it('lists what a bank statement says in place of an amount', async () => {
    const user = userEvent.setup();
    renderFeature(<ImportPage />, '/import', homeBudget());
    await upload(
      user,
      new File(
        [
          '<OFX><STMTTRN><DTPOSTED>20261226<TRNAMT>none<NAME>Hotel</STMTTRN></OFX>',
        ],
        'a.ofx',
      ),
    );
    await screen.findByText('No amount in “none”');
  });

  it('offers no sample file when the source has none', async () => {
    const source: BudgetSource = {
      ...homeBudget(),
      getSampleImportFile: undefined,
    };
    renderFeature(<ImportPage />, '/import', source);
    await screen.findByRole('button', { name: 'Choose file' });
    expect(
      screen.queryByRole('button', { name: 'Use a sample file' }),
    ).toBeNull();
  });

  it('says so when a file cannot be read', async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderFeature(<ImportPage />, '/import', homeBudget());
    await upload(user, new File(['hello'], 'photo.png'));
    expect(
      await screen.findByText(/photo\.png has no transactions we can read/),
    ).toBeTruthy();
  });
});
