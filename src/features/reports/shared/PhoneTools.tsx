import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme } from '@/design-system';

const toolsClass = css({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: theme.space[8],
});
const periodClass = css({ flex: 1, minWidth: 0 });

type PhoneToolsProps = { period?: ReactNode; filterMenu?: ReactNode };

/** The period and the filters above a report on a phone, where the header has no room. */
export function PhoneTools({ period, filterMenu }: PhoneToolsProps) {
  if (!period && !filterMenu) return null;
  return (
    <div className={toolsClass}>
      {period && <div className={periodClass}>{period}</div>}
      {filterMenu}
    </div>
  );
}
