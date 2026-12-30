import type { ReactNode } from 'react';
import { Dialog as AriaDialog, Heading } from 'react-aria-components';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { IconButton } from '../primitives/IconButton';
import { VisuallyHidden } from '../primitives/VisuallyHidden';
import { media, theme } from '../theme';

import { raisedRoundButtons } from './styles';

const { color, size, space, text, weight } = theme;

export type PhoneLook = 'sheet' | 'page';

type DialogBodyProps = {
  title: string;
  /** Off when `headerActions` takes the place of the title. A screen reader still hears it. */
  isTitleShown?: boolean;
  /** In front of the title, such as the picture of a category. */
  picture?: ReactNode;
  /** Before the close button, such as a menu. */
  headerActions?: ReactNode;
  /** `roomy` 28 round a form, `tight` 20 round a list. 20 on a phone. */
  inset?: 'roomy' | 'tight';
  isAlert?: boolean;
  /** On a phone: `page` fills the screen, with the close button first and a large title. */
  phoneLook?: PhoneLook;
  /** The buttons at the end. They stay in sight while the rest scrolls. */
  actions?: ReactNode;
  children?: ReactNode;
};

const dialogClass = css({
  '--dialog-ground': color.card,
  // A field that gets the focus does not end up under the title.
  scrollPaddingTop: space[64],
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  minWidth: 0,
  outline: 'none',
  overflow: 'hidden auto',
  overscrollBehavior: 'contain',
});
const headerClass = css({
  // It stays in place while the rest scrolls, on a ground as wide as the dialog.
  position: 'sticky',
  zIndex: 2,
  top: 0,
  paddingTop: 'var(--dialog-top)',
  background: 'var(--dialog-ground)',
  boxShadow: `-${space[28]} 0 0 var(--dialog-ground), ${space[28]} 0 0 var(--dialog-ground)`,
  // What scrolls under it fades. The room below the title hides this at rest.
  '&::after': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    insetInline: `-${space[28]}`,
    top: '100%',
    height: space[8],
    background: 'linear-gradient(var(--dialog-ground), transparent)',
    pointerEvents: 'none',
  },
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: space[8],
  minHeight: `calc(${size.control} + var(--dialog-top))`,
  marginBottom: space[8],
  // On a phone a `Segmented` does not fit beside the title, so it takes the line below.
  [media.phone]: {
    '&:has(> [role="radiogroup"])': {
      flexWrap: 'wrap',
      rowGap: space[24],
      marginBottom: space[16],
      '& > h2': { flexBasis: `calc(100% - ${size.control} - ${space[8]})` },
      '& > [role="radiogroup"]': { order: 1 },
    },
  },
});
const titleClass = css({
  flex: 1,
  minWidth: 0,
  fontSize: text.title,
  fontWeight: weight.medium,
  lineHeight: 1.2,
  letterSpacing: '-0.01em',
  overflowWrap: 'anywhere',
});
const insteadClass = css({ flex: 1, minWidth: 0 });
// The ring of the last field has room above the buttons.
// Lists reach into the inset, so their words line up with the title.
const contentClass = css({
  '--list-outset': `-${space[20]}`,
  [media.phone]: { '--list-outset': `-${space[16]}` },
  paddingBottom: space[4],
  display: 'grid',
  gap: space[16],
  minWidth: 0,
  gridTemplateColumns: 'minmax(0, 1fr)',
});
const actionsClass = css({
  position: 'sticky',
  zIndex: 1,
  bottom: 0,
  display: 'flex',
  flex: 'none',
  gap: space[8],
  marginTop: 'auto',
  paddingTop: space[20],
  background: color.card,
  // As wide as the dialog, so nothing shows beside the buttons either.
  boxShadow: `-${space[28]} 0 0 ${color.card}, ${space[28]} 0 0 ${color.card}`,
  // The main one, which leads on, is the last and the widest. A `FileButton` has a hidden field after it.
  '& > :nth-last-child(1 of :not(input))': { flex: 1 },
});
const insets = {
  roomy: css({
    '--dialog-top': space[28],
    padding: `0 ${space[28]} ${space[28]}`,
    [media.phone]: {
      '--dialog-top': space[20],
      padding: `0 ${space[20]} ${space[20]}`,
    },
  }),
  tight: css({
    '--dialog-top': space[20],
    padding: `0 ${space[20]} ${space[20]}`,
  }),
};
const safeBottom = `max(${space[20]}, env(safe-area-inset-bottom))`;
const safeAreaClass = css({ [media.phone]: { paddingBottom: safeBottom } });
// The room under the buttons belongs to them, so nothing shows below them while the rest scrolls.
const actionInsets = {
  roomy: css({
    paddingBottom: space[28],
    [media.phone]: { paddingBottom: safeBottom },
  }),
  tight: css({
    paddingBottom: space[20],
    [media.phone]: { paddingBottom: safeBottom },
  }),
};
const withActionsClass = css({ '&&': { paddingBottom: 0 } });
const pageClass = css({
  [media.phone]: {
    '&&': {
      '--dialog-top': `max(${space[8]}, env(safe-area-inset-top))`,
      '--dialog-ground': color.page,
      paddingInline: space[16],
    },
    '& > header': { marginBottom: space[12] },
    '& > header > [slot="close"]': { order: -1 },
    '& > header > h2': {
      fontSize: text.display,
      lineHeight: space[40],
      letterSpacing: '-0.035em',
    },
    '& > div': { gap: space[12] },
    '& > footer': {
      paddingBottom: `max(${space[32]}, env(safe-area-inset-bottom))`,
      background: `linear-gradient(transparent, ${color.page} ${space[24]})`,
      boxShadow: 'none',
    },
    '& > footer > button': { height: '56px' },
    ...raisedRoundButtons,
  },
});

/** The inside of a dialog, a sheet and a side panel. The close button fills the corner and the title is level with it. */
export function DialogBody({
  title,
  isTitleShown = true,
  picture,
  headerActions,
  inset = 'roomy',
  isAlert = false,
  phoneLook = 'sheet',
  actions,
  children,
}: DialogBodyProps) {
  const { t } = useTranslation();
  const heading = (
    <Heading slot="title" level={2} className={titleClass}>
      {title}
    </Heading>
  );
  return (
    <AriaDialog
      className={`${dialogClass} ${insets[inset]} ${safeAreaClass} ${actions ? withActionsClass : ''} ${phoneLook === 'page' ? pageClass : ''}`}
      role={isAlert ? 'alertdialog' : 'dialog'}
    >
      <header className={headerClass}>
        {picture}
        {isTitleShown ? (
          <>
            {heading}
            {headerActions}
          </>
        ) : (
          <>
            <VisuallyHidden>{heading}</VisuallyHidden>
            <div className={insteadClass}>{headerActions}</div>
          </>
        )}
        {!isAlert && (
          <IconButton
            icon="close"
            label={t('Close')}
            slot="close"
            hasTooltip={false}
          />
        )}
      </header>
      <div className={contentClass}>{children}</div>
      {actions && (
        <footer className={`${actionsClass} ${actionInsets[inset]}`}>
          {actions}
        </footer>
      )}
    </AriaDialog>
  );
}
