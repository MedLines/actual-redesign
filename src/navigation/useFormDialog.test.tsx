import { MemoryRouter } from 'react-router';

import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';

import { useFormDialog } from './useFormDialog';

it('starts afresh when it opens and keeps its item while it closes', async () => {
  const { result } = renderHook(() => useFormDialog('note'), {
    wrapper: MemoryRouter,
  });
  act(() => result.current.open('first'));
  const first = result.current;
  expect(first).toMatchObject({ isOpen: true, itemId: 'first' });

  act(() => result.current.close());
  await waitFor(() => expect(result.current.isOpen).toBe(false));
  expect(result.current).toMatchObject({ key: first.key, itemId: 'first' });

  act(() => result.current.open('first'));
  expect(result.current.key).not.toBe(first.key);
});
