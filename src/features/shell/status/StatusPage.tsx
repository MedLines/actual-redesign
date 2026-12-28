import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import {
  CategoryIcon,
  Heading,
  type IconName,
  Inline,
  Text,
  theme,
} from '@/design-system';

type StatusPageProps = {
  icon: IconName;
  title: string;
  /** One or two `Button`s. */
  actions?: ReactNode;
  children: ReactNode;
};

const pageClass = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 520px)',
  placeContent: 'center',
  justifyItems: 'center',
  gap: theme.space[16],
  minHeight: '100dvh',
  padding: theme.space[20],
});
const wordsClass = css({
  display: 'grid',
  gap: theme.space[8],
  marginBottom: theme.space[8],
});

/** A whole page that says why there is nothing else, and where to go. */
export function StatusPage({
  icon,
  title,
  actions,
  children,
}: StatusPageProps) {
  return (
    <main className={pageClass}>
      <CategoryIcon hue="gray" icon={icon} size={56} />
      <div className={wordsClass}>
        <Text as="div" align="center">
          <Heading level={1} isWrapped>
            {title}
          </Heading>
        </Text>
        <Text as="div" tone="mid" align="center" wrap="balance">
          {children}
        </Text>
      </div>
      {actions && (
        <Inline gap={8} justify="center">
          {actions}
        </Inline>
      )}
    </main>
  );
}
