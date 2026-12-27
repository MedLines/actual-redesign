import { useTranslation } from 'react-i18next';

import { useActionNames } from '../text/useActionNames';

import { ActionValue } from './ActionValue';
import { KeptAction } from './KeptAction';
import { type ActionDraft, type ActionKind, newAction } from './ruleDraft';

import { Select } from '@/design-system';

type ActionFieldsProps = {
  action: ActionDraft;
  /** What it can be changed to. */
  kinds: readonly ActionKind[];
  error?: string;
  onChange: (action: ActionDraft) => void;
};

/** The two fields of an action: what to do, and with what. */
export function ActionFields({
  action,
  kinds,
  error,
  onChange,
}: ActionFieldsProps) {
  const { t } = useTranslation();
  const names = useActionNames();
  if (action.kept) return <KeptAction action={action.kept} />;
  const offered = kinds.includes(action.kind) ? kinds : [...kinds, action.kind];
  return (
    <>
      <Select
        label={t('Action')}
        isLabelHidden
        value={action.kind}
        options={offered.map(id => ({ id, label: names[id] }))}
        onChange={kind => onChange({ ...newAction(kind), id: action.id })}
      />
      <ActionValue action={action} error={error} onChange={onChange} />
    </>
  );
}
