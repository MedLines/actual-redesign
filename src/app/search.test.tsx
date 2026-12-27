import { screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';

import { openApp } from './testing/openApp';

import { paths } from '@/navigation';

it('finds an account and leaves itself out of the history', async () => {
  const { user, router } = openApp(paths.budget());
  await screen.findByRole('heading', { name: 'Budget' });
  await router.navigate(`${paths.budget()}?dialog=search`);
  await user.type(await screen.findByPlaceholderText('Search'), 'pension');
  await user.click(await screen.findByRole('menuitem', { name: /Pension/ }));
  await waitFor(() =>
    expect(router.state.location.pathname).toMatch(/^\/accounts\//),
  );
  await router.navigate(-1);
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(paths.budget()),
  );
  expect(router.state.location.search).toBe('');
});
