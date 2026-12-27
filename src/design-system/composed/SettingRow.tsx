import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Text } from '../primitives/Text';
import { media, theme } from '../theme';

const { space } = theme;

type SettingRowProps = {
  label: string;
  /** What it does, when the label alone does not say it. */
  description?: ReactNode;
  /** A `Switch`, a `Select` with `look="quiet"`, a small `Button` or a `Text`. */
  children: ReactNode;
};

const rowClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space[16],
  minHeight: space[48],
  padding: `${space[4]} ${space[20]}`,
  [media.phone]: { padding: `${space[4]} ${space[16]}` },
});
const labelClass = css({ minWidth: 0 });
const controlClass = css({
  flex: 'none',
  maxWidth: '65%',
  // As wide as a quiet `Select`.
  '--full-width': '184px',
  [media.phone]: { '--full-width': '192px' },
});

/** One setting on a card: what it is, and the control that changes it. */
export function SettingRow({ label, description, children }: SettingRowProps) {
  return (
    <div className={rowClass} role="group" aria-label={label}>
      <div className={labelClass}>
        <Text as="p" weight="medium">
          {label}
        </Text>
        {description !== undefined && (
          <Text as="p" size="small" tone="dim">
            {description}
          </Text>
        )}
      </div>
      <div className={controlClass}>{children}</div>
    </div>
  );
}
