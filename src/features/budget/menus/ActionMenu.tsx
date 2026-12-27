import { Fragment } from 'react';

import type { ActionGroups } from './actionTypes';

import { IconButton, Menu, MenuDivider, MenuItem } from '@/design-system';

type ActionMenuProps = {
  /** What the actions are about. */
  label: string;
  groups: ActionGroups;
  size?: 'alone' | 'row';
  align?: 'start' | 'end';
};

/** The three dots with everything that can be done. A phone shows the same actions as a list. */
export function ActionMenu({
  label,
  groups,
  size = 'row',
  align = 'start',
}: ActionMenuProps) {
  return (
    <Menu
      label={label}
      align={align}
      trigger={
        <IconButton icon="more" label={label} size={size} look="quiet" />
      }
    >
      {groups.map((actions, index) => (
        <Fragment key={actions[0]?.id}>
          {index > 0 && <MenuDivider />}
          {actions.map(({ id, label: text, detail, onPress }) => (
            <MenuItem key={id} detail={detail} onPress={onPress}>
              {text}
            </MenuItem>
          ))}
        </Fragment>
      ))}
    </Menu>
  );
}
