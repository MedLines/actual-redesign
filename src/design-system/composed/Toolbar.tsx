import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

const { space } = theme;

type ToolbarProps = {
  label: string;
  /** `Button`s with a `Menu`, such as Filter. */
  children: ReactNode;
  /** At the end: a `SearchField` with `look="card"`, or the menu of the list. */
  end?: ReactNode;
};

const toolbarClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minHeight: '40px',
  padding: `0 ${space[20]}`,
  marginBlock: space[8],
  [media.phone]: { flexWrap: 'wrap', padding: `0 ${space[16]}` },
});
const endClass = css({
  display: 'flex',
  gap: space[8],
  minWidth: 0,
  marginLeft: 'auto',
  [media.phone]: {
    flex: '1 1 auto',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    '& > :has(input)': { flex: '1 1 auto' },
  },
});

/** The tools of a list on its card. While rows are picked, a `SelectionBar` takes its place. */
export function Toolbar({ label, children, end }: ToolbarProps) {
  return (
    <div role="toolbar" aria-label={label} className={toolbarClass}>
      {children}
      {end && <div className={endClass}>{end}</div>}
    </div>
  );
}
