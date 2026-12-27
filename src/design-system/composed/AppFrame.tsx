import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

type AppFrameProps = {
  /** A `ResizablePanel` with the `Sidebar`. Not shown on a phone. */
  sidebar: ReactNode;
  /** The `TabBar`. Only shown on a phone. */
  tabBar: ReactNode;
  /** A `Banner` about the whole budget. */
  banner?: ReactNode;
  children: ReactNode;
};

const frameClass = css({
  [media.wide]: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
  },
});
const sidebarClass = css({
  position: 'sticky',
  top: 0,
  alignSelf: 'start',
  [media.phone]: { display: 'none' },
});
const bannerClass = css({
  padding: `${theme.space[12]} ${theme.space.gutter} 0`,
  // A banner that has nothing to say renders nothing.
  '&:empty': { display: 'none' },
});
const contentClass = css({ minWidth: 0 });

/** The window of the app: the sidebar or the tab bar, and the page beside it. */
export function AppFrame({ sidebar, tabBar, banner, children }: AppFrameProps) {
  return (
    <div className={frameClass}>
      <div className={sidebarClass}>{sidebar}</div>
      <div className={contentClass}>
        {banner && <div className={bannerClass}>{banner}</div>}
        {children}
      </div>
      {tabBar}
    </div>
  );
}
