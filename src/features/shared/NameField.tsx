import { useState } from 'react';

import { TextField } from '@/design-system';

type NameFieldProps = {
  label: string;
  value: string;
  onRename: (name: string) => void;
};

/** A name on top of a card that you change in place. It is saved when you leave the field. An empty one is put back. */
export function NameField({ label, value, onRename }: NameFieldProps) {
  const [draft, setDraft] = useState(value);
  const commit = () => {
    const name = draft.trim();
    if (name === '' || name === value) setDraft(value);
    else onRename(name);
  };
  return (
    <TextField
      label={label}
      isLabelHidden
      look="title"
      value={draft}
      onChange={setDraft}
      onCommit={commit}
    />
  );
}
