import { css } from '@emotion/css';

import { Icon, type IconName } from '../primitives/Icon';
import { PlainButton } from '../primitives/PlainButton';
import { theme } from '../theme';

const { color, space, weight } = theme;

export type ActionListItem = {
  id: string;
  label: string;
  icon?: IconName;
  /** The value it changes, at the end of the line. */
  detail?: string;
  tone?: 'default' | 'danger';
  href?: string;
  onPress?: () => void;
};

type ActionListProps = {
  label: string;
  actions: readonly ActionListItem[];
};

const itemClass = css({
  borderTop: `1px solid ${color.line}`,
  '& > *': { minHeight: space[48] },
});
const lineClass = css({
  display: 'flex',
  flex: 1,
  alignItems: 'center',
  gap: space[12],
  minWidth: 0,
  fontWeight: weight.medium,
});
const dangerClass = css({ '&&': { color: color.negative } });
const detailClass = css({ marginLeft: 'auto', color: color.inkDim });

/** Actions under each other in a `Sheet`, where a menu would be on a wide window. */
export function ActionList({ label, actions }: ActionListProps) {
  return (
    <ul aria-label={label}>
      {actions.map(action => (
        <li key={action.id} className={itemClass}>
          <PlainButton isFullWidth href={action.href} onPress={action.onPress}>
            <span
              className={`${lineClass} ${action.tone === 'danger' ? dangerClass : ''}`}
            >
              {action.icon && <Icon name={action.icon} />}
              {action.label}
              {action.detail !== undefined && (
                <span className={detailClass}>{action.detail}</span>
              )}
            </span>
          </PlainButton>
        </li>
      ))}
    </ul>
  );
}
