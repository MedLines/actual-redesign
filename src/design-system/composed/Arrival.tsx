import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { theme } from '../theme';

const arrivalClass = css({
  display: 'grid',
  justifyItems: 'center',
  gap: theme.space[32],
  width: '100%',
  ...motion.arrive,
});

/** The parts of a first page, one just after the other. Only for a page that people see once. */
export function Arrival({ children }: { children: ReactNode }) {
  return <div className={arrivalClass}>{children}</div>;
}
