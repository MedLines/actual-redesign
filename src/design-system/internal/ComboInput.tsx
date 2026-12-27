import { use, useState } from 'react';
import { ComboBoxStateContext, Input } from 'react-aria-components';

import { css } from '@emotion/css';

import { theme } from '../theme';

import { fieldBox, type FieldLook } from './styles';

type ComboInputProps = {
  look: FieldLook;
  /** Leaves room for the chevron at the end. */
  hasChevron: boolean;
  placeholder?: string;
  autoFocus?: boolean;
};

const inputClass = { box: css(fieldBox('box')), row: css(fieldBox('row')) };
const besideChevronClass = css({
  '&&': { paddingRight: theme.space[40], textOverflow: 'ellipsis' },
});

/** The field of a `ComboBox`. A press opens the list again when it is closed. */
export function ComboInput({ look, hasChevron, ...props }: ComboInputProps) {
  const state = use(ComboBoxStateContext);
  const [wasOpen, setWasOpen] = useState(false);
  return (
    <Input
      {...props}
      className={`${inputClass[look]} ${hasChevron ? besideChevronClass : ''}`}
      // While someone types, React Aria moves its own focus to an option and back. Only a real focus selects the text.
      onFocus={({ currentTarget, nativeEvent }) => {
        if (nativeEvent.isTrusted) currentTarget.select();
      }}
      onPointerDown={() => setWasOpen(state?.isOpen ?? false)}
      onClick={() => {
        if (state && !wasOpen && !state.isOpen) state.open(null, 'manual');
      }}
    />
  );
}
