import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { lightTitle } from '../internal/styles';
import { media, theme } from '../theme';

const { size, space } = theme;

type PageLayoutProps = {
  /** A `PageHeader`. */
  header?: ReactNode;
  children: ReactNode;
  /** Cards about the whole page. They stay in sight at the side. Without room for that they come first, beside each other, and on a phone under each other. */
  side?: ReactNode;
  /** Where `side` goes on a phone: before the cards, or after the first one. */
  sidePlace?: 'first' | 'afterFirst';
  /** `narrow` is one centred column, for the pages before a budget is open. */
  width?: 'full' | 'narrow';
};

const pageClass = css({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  minHeight: '100dvh',
  padding: `0 ${space.gutter} ${space[24]}`,
  [media.phone]: {
    minHeight: 'auto',
    padding: `0 ${space[16]} calc(${size.tabBar} + ${space[24]})`,
  },
});
const narrowClass = css({
  width: '100%',
  maxWidth: '688px',
  margin: '0 auto',
  justifyContent: 'center',
  paddingBlock: `${space[24]} max(${space[40]}, 12dvh)`,
  '& > div': { flex: 'none' },
  [media.phone]: { paddingBlock: `0 ${space[24]}` },
  ...lightTitle,
});
const columnsClass = css({
  display: 'grid',
  flex: 1,
  gap: space[12],
  [media.beside]: {
    gridTemplateColumns: `minmax(0, 1fr) ${size.sideColumn}`,
  },
});
const mainClass = css({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: space[12],
  minWidth: 0,
});
const firstOnPhoneClass = css({
  [media.phone]: {
    display: 'contents',
    '& > :first-child': { order: -2 },
  },
});
const sideClass = css({
  order: -1,
  display: 'grid',
  gridAutoColumns: 'minmax(0, 1fr)',
  gridAutoFlow: 'column',
  gap: space[12],
  minWidth: 0,
  [media.beside]: {
    order: 0,
    display: 'flex',
    flexDirection: 'column',
    position: 'sticky',
    top: '76px',
    minHeight: 'calc(100dvh - 100px)',
    maxHeight: 'max-content',
    alignSelf: 'start',
  },
  [media.phone]: { gridAutoFlow: 'row' },
});

/** The frame of a page: its header, its cards and the column at the side. */
export function PageLayout({
  header,
  children,
  side,
  sidePlace = 'first',
  width = 'full',
}: PageLayoutProps) {
  return (
    <main className={`${pageClass} ${width === 'narrow' ? narrowClass : ''}`}>
      {header}
      {side ? (
        <div className={columnsClass}>
          <div
            className={`${mainClass} ${sidePlace === 'afterFirst' ? firstOnPhoneClass : ''}`}
          >
            {children}
          </div>
          <aside className={sideClass}>{side}</aside>
        </div>
      ) : (
        <div className={mainClass}>{children}</div>
      )}
    </main>
  );
}
