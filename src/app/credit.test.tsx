import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { openApp } from './testing/openApp';

import { paths } from '@/navigation';

const NOTE = { name: 'About this redesign' };

afterEach(cleanup);

it.each([
  ['the welcome page', paths.welcome()],
  ['the settings', paths.settings()],
])('says who designed it and takes feedback on %s', async (_, address) => {
  const { user } = openApp(address);
  const credit = await screen.findByRole('link', { name: /Mohammed Touati$/ });
  expect(credit.getAttribute('href')).toBe('https://www.medtouati.com/');

  await user.click(screen.getByRole('button', { name: 'Send feedback' }));
  const message = await screen.findByRole('menuitem', {
    name: /^Write a message/,
  });
  const issue = screen.getByRole('menuitem', { name: /^Post on GitHub/ });
  expect(message.getAttribute('href')).toContain('#contact');
  expect(message.getAttribute('target')).toBe('_blank');
  expect(issue.getAttribute('href')).toContain('template=feedback.yml');
});

/** The app as it is for someone who first used it that long ago. */
async function openAfter(milliseconds: number, address = paths.budget()) {
  const app = openApp(address);
  await app.source.setDevicePreferences({
    'ui.firstUsedAt': Date.now() - milliseconds,
  });
  await screen.findByRole('link', { name: 'Rules' });
  return app;
}
const LONG_AGO = 60 * 60_000;
const skip = (time: number) => act(() => vi.advanceTimersByTimeAsync(time));

describe('the note about who designed it', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('comes two minutes after the first use, and stays until it is closed', async () => {
    const { source } = await openAfter(0);
    await skip(100_000);
    expect(screen.queryByRole('region', NOTE)).toBeNull();
    await skip(25_000);
    const note = await screen.findByRole('region', NOTE);
    await skip(60_000);
    within(note).getByRole('button', { name: 'Close' }).click();
    await waitFor(() => expect(screen.queryByRole('region', NOTE)).toBeNull());
    const preferences = await source.getDevicePreferences();
    expect(preferences['ui.designerNoteSeen']).toBe(true);
    await skip(200_000);
    expect(screen.queryByRole('region', NOTE)).toBeNull();
  });

  it('gives someone who comes back a moment first', async () => {
    await openAfter(LONG_AGO);
    await skip(5_000);
    expect(screen.queryByRole('region', NOTE)).toBeNull();
    await skip(7_000);
    expect(await screen.findByRole('region', NOTE)).toBeTruthy();
  });

  it('gives the keyboard back when it is closed', async () => {
    const { user } = await openAfter(LONG_AGO);
    await skip(12_000);
    const note = await screen.findByRole('region', NOTE);
    const before = screen.getByRole('link', { name: 'Rules' });
    act(() => before.focus());
    const close = within(note).getByRole('button', { name: 'Close' });
    act(() => close.focus());
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('region', NOTE)).toBeNull());
    expect(document.activeElement).toBe(before);
  });

  it('stays away from Settings, which says the same, and is there after it', async () => {
    const { source, router } = await openAfter(LONG_AGO);
    await skip(12_000);
    await screen.findByRole('region', NOTE);
    await act(() => router.navigate(paths.settings()));
    await screen.findByRole('heading', { name: 'Settings', level: 1 });
    expect(screen.queryByRole('region', NOTE)).toBeNull();
    await act(() => router.navigate(paths.rules()));
    expect(await screen.findByRole('region', NOTE)).toBeTruthy();

    // A new start of the sample does not bring it back later.
    await source.resetSample?.();
    const preferences = await source.getDevicePreferences();
    expect(preferences['ui.designerNoteSeen']).toBe(true);
  });
});
