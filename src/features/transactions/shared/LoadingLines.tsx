import { css } from '@emotion/css';

import { Skeleton, Stack, theme } from '@/design-system';

const boxClass = css({ minHeight: '240px', padding: theme.space[4] });

/** Stands where an amount and its rows will be. */
export function LoadingLines() {
  return (
    <div className={boxClass}>
      <Stack gap={16}>
        <Skeleton width="medium" />
        <Skeleton shape="block" width="long" />
        <Skeleton width="full" />
        <Skeleton width="full" />
        <Skeleton width="full" />
      </Stack>
    </div>
  );
}
