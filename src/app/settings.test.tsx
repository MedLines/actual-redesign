import { screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';

import { openApp } from './testing/openApp';

import { paths } from '@/navigation';

it('keeps what is chosen', async () => {
  const { user, source } = openApp(paths.settings());
  await user.click(await screen.findByRole('radio', { name: 'Midnight' }));
  await user.click(
    screen.getByRole('button', { name: /First day of the week/ }),
  );
  await user.click(await screen.findByRole('option', { name: 'Monday' }));
  await waitFor(async () => {
    expect((await source.getDevicePreferences()).theme).toBe('midnight');
    expect((await source.getPreferences()).firstDayOfWeekIdx).toBe('1');
  });
});
