import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Amount } from '../primitives/Amount';
import { CategoryIcon } from '../primitives/CategoryIcon';
import { Icon, type IconName } from '../primitives/Icon';
import { media, theme, type Hue } from '../theme';

const { corner, space, weight } = theme;

type NoticeProps = {
  children: ReactNode;
  icon?: IconName;
  /** `calm` asks for nothing: a line around it, and a small icon or none. */
  look?: 'tinted' | 'calm';
  /** `red` for what is wrong, `amber` for what waits, `sky` for what is good to know. */
  hue?: Hue;
  /** Whole cents, such as what is overspent. */
  amount?: number;
  /** A `Button` with `size="small"` that puts it right. */
  action?: ReactNode;
};

const noticeClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minHeight: '44px',
  padding: `${space[4]} ${space[8]}`,
  borderRadius: corner.notice,
  background: `color-mix(in srgb, ${theme.hue.text} 8%, ${theme.color.card})`,
  fontWeight: weight.medium,
  [media.phone]: {
    minHeight: space[48],
    marginInline: `-${space[8]}`,
  },
});
const calmClass = css({
  '&&': {
    paddingLeft: space[12],
    background: 'none',
    boxShadow: `inset 0 0 0 1px ${theme.color.line}`,
    color: theme.color.inkMid,
  },
});
const calmIconClass = css({ flex: 'none', color: theme.color.positive });
const textClass = css({ minWidth: 0, textWrap: 'pretty' });
const actionClass = css({ display: 'flex', flex: 'none', marginLeft: 'auto' });

/** Something on a card that asks for one action. About the whole app, use a `Banner`. */
export function Notice({
  children,
  icon,
  look = 'tinted',
  hue = 'red',
  amount,
  action,
}: NoticeProps) {
  const isCalm = look === 'calm';
  return (
    <div className={`${noticeClass} ${isCalm ? calmClass : ''}`} data-hue={hue}>
      {isCalm ? (
        icon && (
          <span className={calmIconClass}>
            <Icon name={icon} size={16} />
          </span>
        )
      ) : (
        <CategoryIcon hue={hue} icon={icon ?? 'alert'} size={28} look="solid" />
      )}
      <span className={textClass}>{children}</span>
      {amount !== undefined && (
        <Amount value={amount} tone={isCalm ? 'plain' : 'negative'} />
      )}
      {action && <span className={actionClass}>{action}</span>}
    </div>
  );
}
