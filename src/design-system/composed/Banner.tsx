import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { CategoryIcon } from '../primitives/CategoryIcon';
import type { IconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Text } from '../primitives/Text';
import { media, theme, type Hue } from '../theme';
import { useIsPhone } from '../useMedia';

const { corner, space } = theme;

type BannerProps = {
  title: string;
  /** What it means and what happens next. */
  children?: ReactNode;
  icon?: IconName;
  hue?: Hue;
  /** One or two `Button`s with `size="small"`. */
  actions?: ReactNode;
  onClose?: () => void;
};

const bannerClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[12],
  padding: `${space[12]} ${space[12]} ${space[12]} ${space[16]}`,
  borderRadius: corner.card,
  background: theme.hue.wash,
  [media.phone]: { flexWrap: 'wrap' },
});
const textClass = css({
  flex: '1 1 200px',
  minWidth: 0,
  [media.phone]: { flexBasis: 0 },
});
const actionsClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: space[8],
  [media.phone]: { flex: '1 0 100%' },
});
const closeClass = css({ [media.phone]: { alignSelf: 'flex-start' } });

/** A message about the whole budget at the top of a page, such as a sync that stopped, with the button that puts it right. */
export function Banner({
  title,
  children,
  icon = 'alert',
  hue = 'amber',
  actions,
  onClose,
}: BannerProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const buttons = actions && (
    <div key="actions" className={actionsClass}>
      {actions}
    </div>
  );
  const close = onClose && (
    <div key="close" className={closeClass}>
      <IconButton
        icon="close"
        label={t('Close')}
        size="row"
        look="quiet"
        hasTooltip={false}
        onPress={onClose}
      />
    </div>
  );
  return (
    <section
      className={bannerClass}
      data-hue={hue}
      role="status"
      aria-label={title}
    >
      <CategoryIcon hue={hue} icon={icon} size={28} look="solid" />
      <div className={textClass}>
        <Text as="p" weight="medium">
          {title}
        </Text>
        {children !== undefined && (
          <Text as="p" size="small" tone="mid">
            {children}
          </Text>
        )}
      </div>
      {/* On a phone the buttons are below the text, and the corner comes first. */}
      {isPhone ? [close, buttons] : [buttons, close]}
    </section>
  );
}
