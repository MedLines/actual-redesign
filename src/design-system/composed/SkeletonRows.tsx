import { css } from '@emotion/css';

import { Skeleton } from '../primitives/Skeleton';
import { media, theme } from '../theme';

const { color, corner, size, space } = theme;

type SkeletonRowsProps = {
  /** What is loading, for screen readers. */
  label: string;
  count?: number;
  /** The strip on top of a card with a group. */
  hasHeader?: boolean;
};

const headerClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '44px',
  marginBottom: space[8],
  padding: `0 ${space[20]}`,
  borderRadius: `${corner.card} ${corner.card} 0 0`,
  background: color.band,
  boxShadow: `inset 0 -1px 0 ${color.line}`,
  [media.phone]: { padding: `0 ${space[16]}` },
});
const rowClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  height: size.row,
  padding: `0 ${space[20]}`,
  '& > :last-child': { marginLeft: 'auto' },
  [media.phone]: { height: '56px', padding: `0 ${space[16]}` },
});
const nameWidths = ['medium', 'long', 'medium', 'medium'] as const;

/** Rows on a `Card` that are still loading, so the page keeps its shape. */
export function SkeletonRows({
  label,
  count = 4,
  hasHeader = false,
}: SkeletonRowsProps) {
  return (
    <div role="status" aria-label={label}>
      {hasHeader && (
        <div className={headerClass}>
          <Skeleton />
          <Skeleton width="short" />
        </div>
      )}
      {Array.from({ length: count }, (_, index) => (
        <div key={`row-${index}`} className={rowClass}>
          <Skeleton shape="circle" />
          <Skeleton width={nameWidths[index % nameWidths.length]} />
          <Skeleton width="short" />
        </div>
      ))}
    </div>
  );
}
