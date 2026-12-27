import { useUpcomingActions } from './useUpcomingActions';
import type { UpcomingRow } from './useUpcomingRows';

import { MenuDivider, MenuItem } from '@/design-system';

type UpcomingMenuItemsProps = {
  row: UpcomingRow;
  payeeName: string;
};

export function UpcomingMenuItems({ row, payeeName }: UpcomingMenuItemsProps) {
  const actions = useUpcomingActions(row, payeeName);
  const items = actions.map(({ id, label, onPress }) => (
    <MenuItem key={id} onPress={onPress}>
      {label}
    </MenuItem>
  ));
  return (
    <>
      {items.slice(0, -1)}
      <MenuDivider />
      {items.at(-1)}
    </>
  );
}
