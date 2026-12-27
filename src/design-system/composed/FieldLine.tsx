import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Text } from '../primitives/Text';
import { media, theme } from '../theme';

const { size, space } = theme;

type FieldLineProps = {
  /** One or two words before the fields, `Every`. Leave it out on a line that goes on from the one above. */
  label?: string;
  /** One or two fields with `isLabelHidden`, or a small `Button`. */
  children: ReactNode;
  /** Two fields with long words stand under each other on a phone. */
  stacksOnPhone?: boolean;
  /** At the end, an `IconButton` with `size="row"` that takes the line away. */
  end?: ReactNode;
};

const lineClass = css({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  alignItems: 'center',
});
const fieldsClass = css({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '2 / span 2',
  alignItems: 'center',
  '& > button': { justifySelf: 'start' },
  '& > * > span > input': {
    width: '100%',
    height: size.field,
    textAlign: 'left',
  },
});

const stackedClass = css({
  [media.phone]: { rowGap: space[8], '& > *': { gridColumn: '1 / -1' } },
});

/** One line of a `FieldPanel`. */
export function FieldLine({
  label,
  children,
  stacksOnPhone = false,
  end,
}: FieldLineProps) {
  return (
    <div className={lineClass}>
      <span>
        {label !== undefined && (
          <Text tone="soft" weight="medium">
            {label}
          </Text>
        )}
      </span>
      <div className={`${fieldsClass} ${stacksOnPhone ? stackedClass : ''}`}>
        {children}
      </div>
      {end}
    </div>
  );
}
