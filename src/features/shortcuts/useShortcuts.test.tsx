import type { ReactNode } from 'react';

import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { type Shortcuts, useShortcuts } from './useShortcuts';

import { BudgetSourceProvider } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';

const source = createSampleBudgetSource({ storage: createMemoryStorage() });

function Page({
  shortcuts,
  children,
}: {
  shortcuts: Shortcuts;
  children?: ReactNode;
}) {
  useShortcuts(shortcuts);
  return children;
}

function renderPage(shortcuts: Shortcuts, children?: ReactNode) {
  return render(
    <BudgetSourceProvider source={source}>
      <Page shortcuts={shortcuts}>{children}</Page>
    </BudgetSourceProvider>,
  );
}

describe('useShortcuts', () => {
  it('tells keys with and without Ctrl and Shift apart', () => {
    const [undo, redo, help] = [vi.fn(), vi.fn(), vi.fn()];
    renderPage({ 'mod+z': undo, 'mod+shift+z': redo, '?': help });
    fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true });
    fireEvent.keyDown(document.body, {
      key: 'Z',
      metaKey: true,
      shiftKey: true,
    });
    fireEvent.keyDown(document.body, { key: '?', shiftKey: true });
    expect([undo, redo, help].map(run => run.mock.calls.length)).toEqual([
      1, 1, 1,
    ]);
  });

  it('rests while you type and while a dialog is open', () => {
    const add = vi.fn();
    const { getByRole, rerender } = renderPage({ n: add }, <input />);
    fireEvent.keyDown(getByRole('textbox'), { key: 'n' });
    rerender(
      <BudgetSourceProvider source={source}>
        <Page shortcuts={{ n: add }}>
          <div role="dialog" />
        </Page>
      </BudgetSourceProvider>,
    );
    fireEvent.keyDown(document.body, { key: 'n' });
    expect(add).not.toHaveBeenCalled();
  });
});
