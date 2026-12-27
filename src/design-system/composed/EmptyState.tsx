import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { CategoryIcon } from '../primitives/CategoryIcon';
import { Heading } from '../primitives/Heading';
import type { IconName } from '../primitives/Icon';
import { Text } from '../primitives/Text';
import { theme, type Hue } from '../theme';

const { space } = theme;

type EmptyStateProps = {
  /** What will be here and how it gets here. */
  children: ReactNode;
  /** For a whole page that is empty. Inside a card the words are enough. */
  title?: string;
  icon?: IconName;
  hue?: Hue;
  /** The button that puts the first thing here. */
  action?: ReactNode;
};

const emptyClass = css({
  display: 'grid',
  // On a stretched card it stands in the middle.
  flex: 1,
  alignContent: 'center',
  justifyItems: 'center',
  gap: space[16],
  padding: `${space[48]} ${space[20]}`,
  textAlign: 'center',
});
const wordsClass = css({ maxWidth: '440px' });

/** What a card or a page says when there is nothing in it yet, or nothing was found. */
export function EmptyState({
  children,
  title,
  icon,
  hue = 'sky',
  action,
}: EmptyStateProps) {
  return (
    <div className={emptyClass}>
      {icon && <CategoryIcon hue={hue} icon={icon} size={56} />}
      <div className={wordsClass}>
        {title !== undefined && <Heading level={2}>{title}</Heading>}
        <Text as="p" tone="soft" weight="medium" align="center" wrap="balance">
          {children}
        </Text>
      </div>
      {action}
    </div>
  );
}
