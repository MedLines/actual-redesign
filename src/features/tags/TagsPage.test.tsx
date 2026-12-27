import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { TagsPage } from './TagsPage';

import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';
import { renderFeature } from '@/testing/renderFeature';

// A whole page takes a while when the machine is busy.
const PAGE_TEST_TIME = 20_000;

describe('TagsPage', { timeout: PAGE_TEST_TIME }, () => {
  afterEach(cleanup);

  it('makes one tag of two when it gets a name that exists', async () => {
    const user = userEvent.setup();
    const source = createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    });
    const before = await source.getTags();
    const [first] = before.filter(({ tag }) => tag !== 'tax');
    renderFeature(<TagsPage />, `/tags?tag=${first?.id}`, source);
    const name = await screen.findByRole('textbox', { name: 'Tag' });
    await user.clear(name);
    await user.type(name, '#tax{Enter}');
    await waitFor(async () =>
      expect(await source.getTags()).toHaveLength(before.length - 1),
    );
    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    await waitFor(async () =>
      expect(await source.getTags()).toHaveLength(before.length),
    );
  });
});
