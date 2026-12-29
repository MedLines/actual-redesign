import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Button } from '../primitives/Button';
import { Menu } from '../primitives/Menu';
import { MenuItem } from '../primitives/MenuItem';
import { toast, Toaster } from '../primitives/Toast';

import { CornerNote } from './CornerNote';

const NOTE = { name: 'Feedback' };
const wait = (time: number) => act(() => vi.advanceTimersByTimeAsync(time));

function show() {
  const onClose = vi.fn();
  render(
    <>
      <CornerNote
        label="Feedback"
        action={
          <Menu label="Send" trigger={<Button>Send</Button>}>
            <MenuItem>By mail</MenuItem>
          </Menu>
        }
        onClose={onClose}
      >
        Is something confusing?
      </CornerNote>
      <Toaster />
    </>,
  );
  return { onClose, note: screen.getByRole('region', NOTE) };
}

describe('CornerNote', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('stays until it is closed', async () => {
    const { onClose } = show();
    await wait(60_000);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('makes room for a toast and comes back after it', async () => {
    show();
    let takeAway: () => void = () => undefined;
    act(() => {
      takeAway = toast({ text: 'Covered' });
    });
    expect(screen.queryByRole('region', NOTE)).toBeNull();
    act(() => takeAway());
    await wait(500);
    expect(screen.getByRole('region', NOTE)).toBeTruthy();
  });
});
