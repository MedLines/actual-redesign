import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ScheduleLengthField } from '../upcoming/ScheduleLengthField';

import type { ScheduleFieldsProps } from './ScheduleFields';

import { Icon, PlainButton, Text, TextField } from '@/design-system';

/** What few schedules need. It is open when one of them is filled in, or has a problem. */
export function MoreFields({ form, problems, onChange }: ScheduleFieldsProps) {
  const { t } = useTranslation();
  const [isAsked, setIsAsked] = useState(
    form.name !== '' || form.upcomingLength !== null,
  );
  const isOpen = isAsked || problems.name !== undefined;
  return (
    <>
      <PlainButton isExpanded={isOpen} onPress={() => setIsAsked(!isOpen)}>
        <Text weight="medium">{t('More options')}</Text>
        <Icon name="chevron-down" size={14} turn={isOpen ? 'none' : 'left'} />
      </PlainButton>
      {isOpen && (
        <>
          <TextField
            label={t('Name, if you want one')}
            value={form.name}
            error={problems.name}
            onChange={name => onChange({ name })}
          />
          <ScheduleLengthField
            value={form.upcomingLength}
            onChange={upcomingLength => onChange({ upcomingLength })}
          />
        </>
      )}
    </>
  );
}
