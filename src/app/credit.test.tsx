import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { openApp } from './testing/openApp';

import { paths } from '@/navigation';

const NOTE = { name: 'About this redesign' };

afterEach(cleanup);

it.each([
  ['the welcome page', paths.welcome()],
  ['the settings', paths.settings()],
  ['the budget', paths.budget()],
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

describe('the note about who designed it', () => {
  it('comes with the second page, and only once', async () => {
    const { source, router } = openApp(paths.budget());
    await screen.findByRole('link', { name: 'Mohammed Touati' });
    expect(screen.queryByRole('region', NOTE)).toBeNull();

    await router.navigate(paths.payees());
    const note = await screen.findByRole('region', NOTE);
    within(note).getByRole('button', { name: 'Close' }).click();
    await waitFor(() => expect(screen.queryByRole('region', NOTE)).toBeNull());
    const preferences = await source.getDevicePreferences();
    expect(preferences['ui.designerNoteSeen']).toBe(true);

    await router.navigate(paths.rules());
    await screen.findByRole('heading', { name: 'Rules', level: 1 });
    expect(screen.queryByRole('region', NOTE)).toBeNull();
  });

  it('gives the keyboard back when it is closed', async () => {
    const { user, router } = openApp(paths.budget());
    await screen.findByRole('link', { name: 'Mohammed Touati' });
    await router.navigate(paths.payees());
    const note = await screen.findByRole('region', NOTE);
    const before = screen.getByRole('link', { name: 'Rules' });
    act(() => before.focus());
    const inNote = within(note);
    act(() => inNote.getByRole('link', { name: 'Mohammed Touati' }).focus());
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(
      inNote.getByRole('button', { name: 'Close' }),
    );
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('region', NOTE)).toBeNull());
    expect(document.activeElement).toBe(before);
  });

  it('does not come back after Settings or a new start of the sample', async () => {
    const { source, router } = openApp(paths.budget());
    await screen.findByRole('link', { name: 'Mohammed Touati' });
    await router.navigate(paths.payees());
    await screen.findByRole('region', NOTE);
    await router.navigate(paths.settings());
    await screen.findByRole('heading', { name: 'Settings', level: 1 });
    await router.navigate(paths.rules());
    await screen.findByRole('heading', { name: 'Rules', level: 1 });
    expect(screen.queryByRole('region', NOTE)).toBeNull();

    await source.resetSample?.();
    const preferences = await source.getDevicePreferences();
    expect(preferences['ui.designerNoteSeen']).toBe(true);
  });

  it('stays away from Settings, which says the same', async () => {
    const { router } = openApp(paths.budget());
    await screen.findByRole('link', { name: 'Mohammed Touati' });
    await router.navigate(paths.settings());
    await screen.findByRole('heading', { name: 'Settings', level: 1 });
    expect(screen.queryByRole('region', NOTE)).toBeNull();
  });
});
