import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { ActionRow } from './ActionRow';
import { NewBudgetFormats } from './NewBudgetFormats';
import { useFreeName } from './useFreeName';

import {
  BudgetSourceError,
  type BudgetType,
  type SyncedPreferences,
  useBatch,
  useFileActions,
  usePending,
  usePreferenceActions,
} from '@/data';
import {
  Button,
  ChoiceList,
  Inline,
  Stack,
  Switch,
  Text,
  TextField,
} from '@/design-system';
import { paths, useDialog } from '@/navigation';

export type NewBudgetFormatChoice = Required<
  Pick<SyncedPreferences, 'numberFormat' | 'dateFormat' | 'firstDayOfWeekIdx'>
>;

/** What a budget needs before the first month: a name, a method and formats. */
export function NewBudgetForm({ canSync }: { canSync: boolean }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const freeName = useFreeName();
  const importBudget = useDialog('import-budget');
  const { createBudget } = useFileActions();
  const { setPreference } = usePreferenceActions();
  const { batchBudgetUpdates } = useBatch();
  const [name, setName] = useState(() => freeName(t('My Finances')));
  const [budgetType, setBudgetType] = useState<BudgetType>('envelope');
  const [isSynced, setIsSynced] = useState(true);
  const [formats, setFormats] = useState<NewBudgetFormatChoice>({
    numberFormat: 'comma-dot',
    dateFormat: 'MM/dd/yyyy',
    firstDayOfWeekIdx: '0',
  });
  const create = usePending(async () => {
    const localOnly = !canSync || !isSynced;
    await createBudget({ name: name.trim(), localOnly, budgetType });
    await batchBudgetUpdates(async () => {
      await setPreference('numberFormat', formats.numberFormat);
      await setPreference('dateFormat', formats.dateFormat);
      await setPreference('firstDayOfWeekIdx', formats.firstDayOfWeekIdx);
    });
    void navigate(paths.budget());
  });
  const isTaken =
    create.error instanceof BudgetSourceError &&
    create.error.code === 'duplicate-name';

  return (
    <form
      noValidate
      onSubmit={event => {
        event.preventDefault();
        // What went wrong stands in the form.
        create.run().catch(() => undefined);
      }}
    >
      <Stack gap={40}>
        <Stack gap={16}>
          <TextField
            label={t('Name')}
            value={name}
            onChange={value => {
              create.reset();
              setName(value);
            }}
            error={
              isTaken
                ? t('This name is already in use. Choose another one.')
                : undefined
            }
          />
          <ChoiceList
            label={t('Budget type')}
            value={budgetType}
            onChange={setBudgetType}
            choices={[
              {
                id: 'envelope',
                label: t('Envelope budgeting'),
                note: t('Recommended'),
                description: t(
                  'Budget only the money you already have. Category balances carry over from month to month.',
                ),
              },
              {
                id: 'tracking',
                label: t('Tracking budgeting'),
                description: t(
                  'Budget against the income you expect. Category balances start again each month.',
                ),
              },
            ]}
          />
          <NewBudgetFormats value={formats} onChange={setFormats} />
          {canSync && (
            <Inline justify="between">
              <Text weight="medium">{t('Sync to the server')}</Text>
              <Switch
                label={t('Sync to the server')}
                isSelected={isSynced}
                onChange={setIsSynced}
              />
            </Inline>
          )}
          {create.error && !isTaken && (
            <Text as="p" tone="negative">
              {t('The budget was not created. Try again.')}
            </Text>
          )}
        </Stack>
        <ActionRow>
          <Button
            variant="main"
            type="submit"
            isDisabled={!name.trim() || create.isPending}
          >
            {create.isPending ? t('Creating…') : t('Create budget')}
          </Button>
          <Button onPress={() => importBudget.open()}>
            {t('I have a budget in another app')}
          </Button>
        </ActionRow>
      </Stack>
    </form>
  );
}
