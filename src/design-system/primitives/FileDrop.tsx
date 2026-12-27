import type { ReactNode } from 'react';
import { DropZone, Text } from 'react-aria-components';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

import { CategoryIcon } from './CategoryIcon';
import { FileButton } from './FileButton';

const { color, corner, space, text, weight } = theme;

type FileDropProps = {
  /** What to drop, `Drop a file from your bank`. */
  title: string;
  /** The kinds of file, in words. */
  detail: string;
  /** Their endings, `['.csv', '.ofx']`. */
  accepts: readonly string[];
  /** The words on the button. */
  chooseLabel: string;
  onChoose: (file: File) => void;
  /** Beside the button, a second `Button`, such as one for a sample. */
  action?: ReactNode;
  /** Under the button: other ways to get the same done. */
  children?: ReactNode;
};

const zoneClass = css({
  display: 'grid',
  flex: '1 0 auto',
  alignContent: 'center',
  justifyItems: 'center',
  gap: space[16],
  minHeight: '420px',
  padding: `${space[40]} ${space[20]}`,
  border: `1.5px dashed ${color.lineDashed}`,
  borderRadius: corner.card,
  background: color.card,
  textAlign: 'center',
  [media.phone]: { minHeight: 0, padding: `${space[16]} ${space[20]}` },
  '&[data-drop-target]': { borderColor: color.ink, background: color.fill },
});
const titleClass = css({
  fontSize: text.title,
  fontWeight: weight.medium,
  letterSpacing: '-0.02em',
});
const detailClass = css({
  marginTop: space[2],
  color: color.inkSoft,
  fontWeight: weight.medium,
});

const buttonsClass = css({
  display: 'flex',
  gap: space[8],
  [media.phone]: {
    flexDirection: 'column',
    width: 'min(280px, 100%)',
    '& button': { width: '100%', height: space[48] },
  },
});

/** Takes a file you drop on it or choose. The button alone is a `FileButton`. */
export function FileDrop({
  title,
  detail,
  accepts,
  chooseLabel,
  onChoose,
  action,
  children,
}: FileDropProps) {
  return (
    <DropZone
      className={zoneClass}
      onDrop={event => {
        const dropped = event.items.find(item => item.kind === 'file');
        if (dropped) void dropped.getFile().then(onChoose);
      }}
    >
      <CategoryIcon hue="sky" icon="file-up" size={56} />
      <div>
        <Text slot="label" className={titleClass}>
          {title}
        </Text>
        <p className={detailClass}>{detail}</p>
      </div>
      <div className={buttonsClass}>
        <FileButton variant="main" accepts={accepts} onChoose={onChoose}>
          {chooseLabel}
        </FileButton>
        {action}
      </div>
      {children}
    </DropZone>
  );
}
