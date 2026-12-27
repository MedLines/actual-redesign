import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { useFoldedColumns } from './foldedColumns';

import { theme } from '@/design-system';

type PayeeCellProps = {
  children: ReactNode;
  /** Shown under the payee when the list has no room for its column. */
  account?: ReactNode;
  notes?: ReactNode;
};

const linesClass = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  width: '100%',
  minWidth: 0,
  paddingBlock: theme.space[4],
  // The cells in it are as high as a row when they stand alone.
  '& button > span, & [data-cell-box]': { height: 'auto' },
});
const underClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  minWidth: 0,
  '& > *': { flex: '0 1 auto', minWidth: 0 },
  // The account is short, the note gives way.
  '& > :first-child:not(:last-child)': { flex: 'none' },
});

export function PayeeCell({ children, account, notes }: PayeeCellProps) {
  const folded = useFoldedColumns();
  const accountUnder = folded.has('account') ? account : undefined;
  const notesUnder = folded.has('notes') ? notes : undefined;
  if (!accountUnder && !notesUnder) return children;
  return (
    <div className={linesClass}>
      {children}
      <div className={underClass}>
        {accountUnder}
        {notesUnder}
      </div>
    </div>
  );
}
