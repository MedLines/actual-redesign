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

  it('leaves by itself', async () => {
    const { onClose } = show();
    await wait(7000);
    expect(onClose).not.toHaveBeenCalled();
    await wait(1500);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('stays while someone points at it', async () => {
    const { onClose, note } = show();
    fireEvent.pointerOver(note);
    await wait(20_000);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.pointerOut(note);
    await wait(8500);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not wait for a pointer that was over its menu when that closed', async () => {
    const { onClose } = show();
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await wait(100);
    const item = screen.getByRole('menuitem', { name: 'By mail' });
    fireEvent.pointerOver(item);
    await wait(20_000);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(item, { key: 'Escape' });
    fireEvent.keyUp(item, { key: 'Escape' });
    await wait(500);
    act(() => (document.activeElement as HTMLElement).blur());
    await wait(8500);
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
