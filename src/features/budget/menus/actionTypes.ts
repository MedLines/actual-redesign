import type { ActionListItem } from '@/design-system';

export type BudgetActionItem = ActionListItem & {
  /** It opens a dialog of its own, which takes the place of the open sheet. */
  opensDialog?: boolean;
};

/** Actions that belong together, with a line between one group and the next. */
export type ActionGroups = readonly (readonly BudgetActionItem[])[];

/** For a list in a sheet: the sheet closes once something is done. */
export function closingAfter(
  actions: readonly BudgetActionItem[],
  close: () => void,
): ActionListItem[] {
  return actions.map(({ opensDialog, onPress, ...action }) => ({
    ...action,
    onPress: () => {
      onPress?.();
      if (!opensDialog) close();
    },
  }));
}
