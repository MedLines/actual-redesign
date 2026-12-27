import { use, useEffect } from 'react';
import { ComboBoxStateContext } from 'react-aria-components';

type HighlightFirstProps = {
  /** The option that Enter and Tab take, while someone types. */
  optionId: string | undefined;
};

/** Stands inside a `ComboBox`, which otherwise highlights nothing until an arrow key is pressed. */
export function HighlightFirst({ optionId }: HighlightFirstProps) {
  const state = use(ComboBoxStateContext);
  const manager = state?.selectionManager;
  const isNeeded =
    state?.isOpen === true &&
    optionId !== undefined &&
    manager?.focusedKey === null &&
    state.collection.getItem(optionId) !== null;
  // After every render, because typing clears the highlight.
  useEffect(() => {
    if (isNeeded) manager?.setFocusedKey(optionId);
  });
  return null;
}
