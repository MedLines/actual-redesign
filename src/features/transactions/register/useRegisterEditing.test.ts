import { act, renderHook } from '@testing-library/react';
import { expect, test } from 'vitest';

import { useRegisterEditing } from './useRegisterEditing';

test('another row takes the place of the open one in one step', async () => {
  const seen: (string | undefined)[] = [];
  const { result } = renderHook(() => {
    const editing = useRegisterEditing();
    seen.push(editing.editing?.id);
    return editing;
  });
  await act(() => result.current.start({ id: 'first' }, 'payee'));
  result.current.openRow.current = {
    finish: () => {
      result.current.close('first');
      return Promise.resolve(true);
    },
  };
  seen.length = 0;
  await act(() => result.current.start({ id: 'second' }, 'payee'));

  expect(new Set(seen)).toEqual(new Set(['second']));
});

test('a row that cannot be saved stays open', async () => {
  const { result } = renderHook(() => useRegisterEditing());
  await act(() => result.current.start({ id: 'first' }, 'payee'));
  result.current.openRow.current = { finish: () => Promise.resolve(false) };
  await act(() => result.current.start({ id: 'second' }, 'payee'));

  expect(result.current.editing?.id).toBe('first');
});
