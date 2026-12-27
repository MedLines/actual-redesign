import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';

import { act, renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';

import { useDialog } from './useDialog';

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter initialEntries={['/budget?month=2026-12']}>
    {children}
  </MemoryRouter>
);

test('closes a dialog that came with the address', () => {
  const { result } = renderHook(
    () => ({ dialog: useDialog('transfer'), location: useLocation() }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <MemoryRouter initialEntries={['/budget?dialog=transfer&item=rent']}>
          {children}
        </MemoryRouter>
      ),
    },
  );

  expect(result.current.dialog.itemId).toBe('rent');
  act(() => result.current.dialog.close());
  expect(result.current.location.search).toBe('');
});

test('opens and closes in the address and leaves the rest alone', () => {
  const { result } = renderHook(
    () => ({ dialog: useDialog('transfer'), location: useLocation() }),
    { wrapper },
  );

  act(() => result.current.dialog.open('groceries'));
  expect(result.current.dialog).toMatchObject({
    isOpen: true,
    itemId: 'groceries',
  });
  expect(result.current.location.search).toBe(
    '?month=2026-12&dialog=transfer&item=groceries',
  );

  act(() => result.current.dialog.close());
  expect(result.current.dialog.isOpen).toBe(false);
  expect(result.current.location.search).toBe('?month=2026-12');
});
