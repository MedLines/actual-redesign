import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { raisedRoundButtons } from '../internal/styles';
import { Heading } from '../primitives/Heading';
import { IconButton } from '../primitives/IconButton';
import { media, theme } from '../theme';

const { color, space } = theme;

type PageHeaderProps = {
  title: string;
  /** Where the back button goes, on a page that was opened from another. */
  backHref?: string;
  /** Against the title: an `IconButton` with `size="row"`, such as the note of a month. */
  titleAction?: ReactNode;
  /** Right after the title: the months, or a `Segmented` with `surface="page"`. */
  beside?: ReactNode;
  /** `beside` takes all the room up to the actions, for a `MonthStrip`. */
  isBesideWide?: boolean;
  /** At the end: a `Button` and the `Menu` of the page. On a phone only round buttons fit. */
  actions?: ReactNode;
};

const headerClass = css({
  position: 'sticky',
  zIndex: 5,
  top: 0,
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minHeight: '76px',
  margin: `0 -${space[4]}`,
  padding: `${space[16]} ${space[4]}`,
  // One pixel short, so the outline of the card below keeps its top.
  background: `linear-gradient(${color.page}, ${color.page}) top / 100% calc(100% - 1px) no-repeat`,
  [media.phone]: {
    position: 'static',
    flexWrap: 'wrap',
    minHeight: space[48],
    margin: `0 0 ${space[12]}`,
    padding: `${space[8]} 0 0`,
    ...raisedRoundButtons,
  },
});
const titleClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  flex: 'none',
  minWidth: 0,
  // A name someone chose can be long. It is cut, and the actions stay.
  maxWidth: '60%',
  // A phone gives a long one two lines before it cuts.
  [media.phone]: {
    flex: '1 1 0',
    maxWidth: 'none',
    '& > h1': {
      display: '-webkit-box',
      WebkitBoxOrient: 'vertical',
      WebkitLineClamp: 2,
      whiteSpace: 'normal',
    },
  },
});
const titleActionClass = css({ flex: 'none', marginLeft: `-${space[8]}` });
const besideClass = css({
  minWidth: 0,
  marginLeft: space[16],
  [media.phone]: {
    order: 1,
    flex: '1 1 100%',
    margin: `${space[4]} 0 0`,
    '& > *': { width: '100%' },
  },
});
const wideClass = css({
  flex: 1,
  marginRight: space[8],
  '& > *': { width: '100%' },
});
const actionsClass = css({
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: space[8],
  marginLeft: 'auto',
});

/** The top of a page: its name, what it shows and what you can do. */
export function PageHeader({
  title,
  backHref,
  titleAction,
  beside,
  isBesideWide = false,
  actions,
}: PageHeaderProps) {
  const { t } = useTranslation();
  return (
    <header className={headerClass}>
      {backHref !== undefined && (
        <IconButton
          icon="chevron-left"
          label={t('Back')}
          href={backHref}
          hasTooltip={false}
        />
      )}
      <div className={titleClass}>
        <Heading level={1}>{title}</Heading>
        {titleAction && <div className={titleActionClass}>{titleAction}</div>}
      </div>
      {beside && (
        <div className={`${besideClass} ${isBesideWide ? wideClass : ''}`}>
          {beside}
        </div>
      )}
      {actions && <div className={actionsClass}>{actions}</div>}
    </header>
  );
}
