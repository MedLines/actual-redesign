import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Card, theme } from '@/design-system';

type ReportMainProps = {
  /** Above the report: on a phone its period and filters, and the filters that are on. */
  above?: ReactNode;
  /** The card takes the height of the page, when no figures stand under it. */
  isStretched: boolean;
  /** The number and the chart. */
  children: ReactNode;
};

const mainClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[12],
  '&:last-child': { flex: 1 },
});
const contentClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: theme.space[16],
});

/** The first card on the page of a report, with what narrows it down above it. */
export function ReportMain({ above, isStretched, children }: ReportMainProps) {
  return (
    <div className={mainClass}>
      {above}
      <Card isStretched={isStretched}>
        <div className={contentClass}>{children}</div>
      </Card>
    </div>
  );
}
