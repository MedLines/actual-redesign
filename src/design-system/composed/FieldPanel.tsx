import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme } from '../theme';

const { color, corner, space } = theme;

type FieldPanelProps = {
  /** What it sets, for screen readers. */
  label: string;
  /** `FieldLine`s. */
  children: ReactNode;
};

const panelClass = css({
  display: 'grid',
  gridTemplateColumns: `minmax(52px, auto) minmax(0, 1fr) minmax(0, 1fr) ${space[32]}`,
  gap: space[8],
  padding: space[12],
  borderRadius: corner.list,
  background: `color-mix(in srgb, ${color.fill} 60%, transparent)`,
  '--field-fill': color.card,
});

/** More to set about the field above it, such as how often something repeats. */
export function FieldPanel({ label, children }: FieldPanelProps) {
  return (
    <div role="group" aria-label={label} className={panelClass}>
      {children}
    </div>
  );
}
