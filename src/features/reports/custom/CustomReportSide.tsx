import { useTranslation } from 'react-i18next';

import { WideSetting } from '../settings/WideSetting';

import { CustomReportSettings } from './CustomReportSettings';
import type { ReportSaving } from './useReportSaving';

import { useIsReadOnly } from '@/data';
import { Button, Card, Stack, Text, TextField } from '@/design-system';
import { useDialog } from '@/navigation';

type CustomReportSideProps = { isSaved: boolean; saving: ReportSaving };

/** The name of a report, everything it is set to, and saving it. */
export function CustomReportSide({ isSaved, saving }: CustomReportSideProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const saveAsNew = useDialog('save-as-new');
  const { report, change, isChanged, isOnCard, dashboard } = saving;
  const hasSave = !isSaved || isChanged;
  const saveLabel = isSaved ? t('Update report') : t('Save report');
  if (isReadOnly) {
    return (
      <Card inset="rows" isStretched>
        <CustomReportSettings report={report} onChange={change} />
        {isChanged && (
          <WideSetting>
            <Button isFullWidth onPress={saving.reset}>
              {t('Undo the changes')}
            </Button>
          </WideSetting>
        )}
      </Card>
    );
  }
  return (
    <Card inset="rows" isStretched>
      <WideSetting>
        <TextField
          label={t('Name')}
          value={report.name}
          error={saving.nameError}
          onChange={name => change({ name })}
        />
      </WideSetting>
      <CustomReportSettings report={report} onChange={change} />
      <WideSetting>
        <Stack gap={8}>
          {isSaved && isChanged && (
            <Text as="p" tone="mid">
              {t('Unsaved changes')}
            </Text>
          )}
          {hasSave && (
            <Button
              variant="main"
              isFullWidth
              isDisabled={saving.save.isPending}
              onPress={() => void saving.save.run()}
            >
              {saving.save.isPending ? t('Saving…') : saveLabel}
            </Button>
          )}
          {isSaved && isChanged && (
            <>
              <Button isFullWidth onPress={() => saveAsNew.open()}>
                {t('Save as new')}
              </Button>
              <Button isFullWidth onPress={saving.reset}>
                {t('Undo the changes')}
              </Button>
            </>
          )}
          {dashboard && !isOnCard && !(isSaved && isChanged) && (
            <Button
              isFullWidth
              isDisabled={saving.addCard.isPending}
              onPress={() => void saving.addCard.run()}
            >
              {t('Add to {{name}}', { name: dashboard.name })}
            </Button>
          )}
        </Stack>
      </WideSetting>
    </Card>
  );
}
