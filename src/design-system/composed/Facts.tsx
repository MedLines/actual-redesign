import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { truncate } from '../internal/styles';
import { Amount } from '../primitives/Amount';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { media, theme, type Hue } from '../theme';

const { color, corner, hue, space, text, weight } = theme;

export type Fact = {
  id: string;
  label: string;
  /** A dot in the colour the chart gives it. */
  hue?: Hue;
  /** Whole cents, or words. */
  value: number | ReactNode;
  /** Underlines the value. Shows where it comes from. */
  onPress?: () => void;
};

type FactsProps = {
  facts: readonly Fact[];
  /** `rows` puts each value at the end of its line, `columns` puts a few beside each other. */
  layout?: 'rows' | 'columns';
  fraction?: 'auto' | 'hide';
  /** The rows share the height that is left on a stretched `Card`. */
  isStretched?: boolean;
};

const dotClass = css({
  display: 'inline-block',
  width: '10px',
  height: '10px',
  marginRight: space[8],
  borderRadius: corner.bar,
  background: hue.base,
});
const underlinedClass = css({
  textDecoration: 'underline',
  textDecorationColor: `color-mix(in srgb, currentColor 40%, transparent)`,
  textUnderlineOffset: space[4],
});
const rowsClass = css({ marginBottom: `-${space[8]}` });
const stretchedClass = css({
  display: 'grid',
  flex: 1,
  gridAutoRows: `minmax(${space[28]}, 1fr)`,
  marginTop: space[8],
});
const rowClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space[12],
  minHeight: space[28],
  '&:has([role="switch"])': { minHeight: '36px' },
  '& dt': { ...truncate, color: color.inkMid },
  '& dd': {
    flex: 'none',
    maxWidth: '65%',
    fontWeight: weight.medium,
    textAlign: 'end',
  },
  [media.phone]: {
    minHeight: space[32],
    '& dt': { fontWeight: weight.medium },
  },
});
const columnsClass = css({
  display: 'grid',
  // A longer name gets more room before it wraps.
  gridAutoColumns: 'auto',
  gridAutoFlow: 'column',
  gap: space[12],
  '& dt': { color: color.inkSoft, fontSize: text.small },
  '& dd': { fontWeight: weight.medium },
});

function showValue({ value, onPress }: Fact, fraction: FactsProps['fraction']) {
  const shown =
    typeof value === 'number' ? (
      <Amount value={value} fraction={fraction} />
    ) : (
      <Text weight="medium">{value}</Text>
    );
  return onPress ? (
    <PlainButton onPress={onPress}>
      <span className={underlinedClass}>{shown}</span>
    </PlainButton>
  ) : (
    shown
  );
}

/** A few names with their values. For things you can open or pick, use a `Table`. */
export function Facts({
  facts,
  layout = 'rows',
  fraction = 'auto',
  isStretched = false,
}: FactsProps) {
  return (
    <dl
      className={`${layout === 'rows' ? rowsClass : columnsClass} ${isStretched ? stretchedClass : ''}`}
    >
      {facts.map(fact => (
        <div key={fact.id} className={layout === 'rows' ? rowClass : undefined}>
          <dt>
            {fact.hue && <span className={dotClass} data-hue={fact.hue} />}
            {fact.label}
          </dt>
          <dd data-side={layout === 'rows' ? 'end' : undefined}>
            {showValue(fact, fraction)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
