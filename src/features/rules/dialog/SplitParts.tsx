import { useTranslation } from 'react-i18next';

import { PartFields } from './PartFields';
import type { PartDraft } from './ruleDraft';

import { FieldPanel } from '@/design-system';

type SplitPartsProps = {
  parts: readonly PartDraft[];
  errorOf: (id: string) => string | undefined;
  onChange: (parts: PartDraft[]) => void;
};

/** What a transaction is split into. */
export function SplitParts({ parts, errorOf, onChange }: SplitPartsProps) {
  const { t } = useTranslation();
  const canRemove = parts.length > 1;
  return (
    <FieldPanel label={t('Parts')}>
      {parts.map((part, index) => (
        <PartFields
          key={part.id}
          part={part}
          number={index + 1}
          errorOf={errorOf}
          onChange={next =>
            onChange(parts.map(other => (other.id === part.id ? next : other)))
          }
          onRemove={
            canRemove
              ? () => onChange(parts.filter(({ id }) => id !== part.id))
              : undefined
          }
        />
      ))}
    </FieldPanel>
  );
}
