import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useScheduleChanges } from '../list/useScheduleChanges';

import { LinkedTransactions } from './LinkedTransactions';
import { ScheduleFields } from './ScheduleFields';
import type { ScheduleForm } from './scheduleForm';
import { useSaveSchedule } from './useSaveSchedule';
import {
  type ScheduleProblems,
  useScheduleProblems,
} from './useScheduleProblems';

import { BudgetSourceError, usePayees } from '@/data';
import { Button, Dialog, Segmented, Switched } from '@/design-system';
import { useUndoToast } from '@/features/shared';

type Tab = 'details' | 'transactions';

type ScheduleEditorProps = {
  scheduleId: string | null;
  initialForm: () => ScheduleForm;
  initialTab: Tab;
  initialLinkedIds: readonly string[];
  isOpen: boolean;
  onClose: () => void;
};

export function ScheduleEditor({
  scheduleId,
  initialForm,
  initialTab,
  initialLinkedIds,
  isOpen,
  onClose,
}: ScheduleEditorProps) {
  const { t } = useTranslation();
  const { data: payees = [] } = usePayees();
  const problemsOf = useScheduleProblems();
  const save = useSaveSchedule();
  const { remove } = useScheduleChanges();
  const showUndoToast = useUndoToast();
  const [opened] = useState(() => ({
    form: initialForm(),
    linkedIds: initialLinkedIds,
  }));
  const [form, setForm] = useState(opened.form);
  const [linkedIds, setLinkedIds] = useState<ReadonlySet<string>>(
    () => new Set(initialLinkedIds),
  );
  const [tab, setTab] = useState(initialTab);
  const [problems, setProblems] = useState<ScheduleProblems>({});

  const name =
    form.name.trim() ||
    (payees.find(({ id }) => id === form.payee)?.name ?? t('Schedule'));
  const change = (changes: Partial<ScheduleForm>) => {
    setForm(current => ({ ...current, ...changes }));
    setProblems({});
  };
  const showProblems = (found: ScheduleProblems) => {
    setTab('details');
    setProblems(found);
  };

  const submit = async () => {
    const found = problemsOf(form);
    if (Object.keys(found).length > 0) {
      showProblems(found);
      return;
    }
    try {
      await save.run({
        scheduleId,
        form,
        initialForm: opened.form,
        linkedIds,
        initialLinkedIds: opened.linkedIds,
      });
    } catch (error) {
      if (!(error instanceof BudgetSourceError)) throw error;
      showProblems(
        error.code === 'duplicate-name'
          ? { name: t('Another schedule has this name.') }
          : { date: t('It has no dates left.') },
      );
      return;
    }
    onClose();
    showUndoToast(
      scheduleId
        ? t('{{name}} is saved', { name })
        : t('{{name}} is scheduled', { name }),
    );
  };

  return (
    <Dialog
      title={scheduleId ? t('Edit schedule') : t('Add schedule')}
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void submit()}
      headerActions={
        <Segmented<Tab>
          label={t('Show')}
          value={tab}
          onChange={setTab}
          choices={[
            { id: 'details', label: t('Details') },
            {
              id: 'transactions',
              label:
                linkedIds.size > 0
                  ? t('Transactions {{count}}', { count: linkedIds.size })
                  : t('Transactions'),
            },
          ]}
        />
      }
      actions={
        <>
          {scheduleId && (
            <Button
              size="large"
              tone="danger"
              onPress={() => {
                onClose();
                void remove({ id: scheduleId, name });
              }}
            >
              {t('Delete')}
            </Button>
          )}
          <Button
            variant="main"
            size="large"
            type="submit"
            isDisabled={save.isPending}
          >
            {scheduleId ? t('Save') : t('Add schedule')}
          </Button>
        </>
      }
    >
      <Switched id={tab} order={tab === 'details' ? 0 : 1}>
        {tab === 'details' ? (
          <ScheduleFields form={form} problems={problems} onChange={change} />
        ) : (
          <LinkedTransactions
            form={form}
            initialLinkedIds={opened.linkedIds}
            linkedIds={linkedIds}
            onChange={setLinkedIds}
          />
        )}
      </Switched>
    </Dialog>
  );
}
