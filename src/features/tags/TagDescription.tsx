import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TextField } from '@/design-system';

type TagDescriptionProps = {
  description: string;
  onChange: (description: string) => void;
};

/** What a tag is for. Saved when you leave the field. */
export function TagDescription({ description, onChange }: TagDescriptionProps) {
  const { t } = useTranslation();
  const [written, setWritten] = useState(description);
  return (
    <TextField
      label={t('Description')}
      isLabelHidden
      placeholder={t('What is it for?')}
      value={written}
      onChange={setWritten}
      onCommit={onChange}
    />
  );
}
