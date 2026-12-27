import {
  type ReactNode,
  type Ref,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
} from 'react';

import { css } from '@emotion/css';

import { SplitFields } from '../form/SplitFields';
import type { TransactionForm } from '../form/useTransactionForm';
import { useTransactionNames } from '../shared/useTransactionNames';

import { useFoldedColumns } from './foldedColumns';
import type { RegisterColumnId } from './registerColumns';
import { useEditRowFields } from './useEditRowFields';
import { useFinishOutside } from './useFinishOutside';

import { TableEditRow, theme } from '@/design-system';

// Starts under the date, after the column of check boxes.
const foldedClass = css({
  display: 'flex',
  gap: theme.space[8],
  paddingInlineStart: theme.space[32],
  '& > *': { flex: '1 1 0', minWidth: 0 },
});

/** Lets the list finish one row before it opens the next. */
export type EditRowHandle = {
  /** Saves what changed. `false` when it has to stay open. */
  finish: () => Promise<boolean>;
};

type TransactionEditRowProps = {
  ref: Ref<EditRowHandle>;
  label: string;
  form: TransactionForm;
  /** Where the typing starts. */
  startsIn: RegisterColumnId;
  isLocked?: boolean;
  /** What else can be set, above the buttons. */
  options?: ReactNode;
  actions: ReactNode;
  onSubmit: () => void;
  onCancel: () => void;
  /** Leaving the row by going on elsewhere. */
  onLeave: () => Promise<boolean>;
};

const cellClass = css({ width: '100%', minWidth: 0 });

const fieldSelector = 'input:not([type="checkbox"]), button';

/** A row of the register with a field in every column. */
export function TransactionEditRow({
  ref,
  label,
  form,
  startsIn,
  isLocked = false,
  options,
  actions,
  onSubmit,
  onCancel,
  onLeave,
}: TransactionEditRowProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const { categoryKind } = useTransactionNames();
  const { draft } = form;
  const folded = useFoldedColumns();
  const fields = useEditRowFields({
    form,
    isLocked,
    categoryKind: categoryKind({
      account: draft.accountId ?? '',
      payee: draft.payeeId,
      is_parent: draft.parts.length > 0,
    }),
  });
  useImperativeHandle(ref, () => ({ finish: onLeave }));
  useFinishOutside(boxRef, () => void onLeave());
  const focusStart = useEffectEvent(() => {
    const start = boxRef.current?.querySelector(`[data-column="${startsIn}"]`);
    const target =
      start?.querySelector<HTMLElement>(fieldSelector) ??
      boxRef.current?.querySelector<HTMLElement>(fieldSelector);
    target?.focus();
    // A press on “Categorize” asks for the list. A transfer has no category, so no list either.
    if (startsIn === 'category' && draft.categoryId === null)
      start?.querySelector<HTMLElement>('input')?.click();
  });
  useEffect(() => focusStart(), [startsIn]);

  return (
    <div ref={boxRef}>
      <TableEditRow
        label={label}
        cells={Object.fromEntries(
          Object.entries(fields).map(([columnId, field]) => [
            columnId,
            <div key={columnId} className={cellClass} data-column={columnId}>
              {field}
            </div>,
          ]),
        )}
        actions={actions}
        onSubmit={onSubmit}
        onCancel={onCancel}
      >
        {folded.size > 0 && (
          <div className={foldedClass}>
            {(['account', 'notes'] as const)
              .filter(columnId => folded.has(columnId))
              .map(columnId => (
                <div key={columnId} data-column={columnId}>
                  {fields[columnId]}
                </div>
              ))}
          </div>
        )}
        {draft.parts.length > 0 && <SplitFields form={form} />}
        {options}
      </TableEditRow>
    </div>
  );
}
