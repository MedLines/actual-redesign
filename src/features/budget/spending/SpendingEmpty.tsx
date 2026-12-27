import { css } from '@emotion/css';

import { Text } from '@/design-system';

const emptyClass = css({
  display: 'grid',
  flex: 1,
  placeItems: 'center',
  maxWidth: '280px',
  margin: '0 auto',
});

/** What a view of the spending card says before anything is spent. */
export function SpendingEmpty({ children }: { children: string }) {
  return (
    <div className={emptyClass}>
      <Text as="p" tone="mid" align="center" weight="medium">
        {children}
      </Text>
    </div>
  );
}
