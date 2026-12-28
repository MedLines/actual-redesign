import { useTranslation } from 'react-i18next';

import {
  type ImportFile,
  importFileExtensions,
  useHasBanks,
  useSampleImportFile,
} from '@/data';
import {
  Button,
  FileDrop,
  Inline,
  Notice,
  PageHeader,
  PageLayout,
  Stack,
  TextLink,
  useIsPhone,
} from '@/design-system';
import { paths } from '@/navigation';

type FileChoiceProps = {
  accountId: string | null;
  /** Why the last file could not be used. */
  error: string | null;
  onChoose: (file: ImportFile) => void;
};

/** Asks for a file from the bank. */
export function FileChoice({ accountId, error, onChoose }: FileChoiceProps) {
  const { t } = useTranslation();
  const hasBanks = useHasBanks();
  const isPhone = useIsPhone();
  const getSampleFile = useSampleImportFile();
  const read = async (file: File) =>
    onChoose({
      name: file.name,
      bytes: new Uint8Array(await file.arrayBuffer()),
    });
  return (
    <PageLayout
      header={
        <PageHeader
          title={t('Import')}
          backHref={isPhone ? paths.accounts() : undefined}
        />
      }
    >
      <FileDrop
        title={
          isPhone
            ? t('Choose a file from your bank')
            : t('Drop a file from your bank')
        }
        detail={t('CSV, Excel, OFX, QFX, QIF or CAMT')}
        accepts={importFileExtensions}
        chooseLabel={t('Choose file')}
        onChoose={file => void read(file)}
        action={
          getSampleFile && (
            <Button
              onPress={() => void getSampleFile(accountId).then(onChoose)}
            >
              {t('Use a sample file')}
            </Button>
          )
        }
      >
        <Stack gap={16} align="center">
          {error !== null && (
            <Notice icon="alert" hue="red">
              {error}
            </Notice>
          )}
          <Inline gap={20} justify="center" layout="wrap">
            {hasBanks && (
              <TextLink href={paths.banks()}>
                {t('Link your bank instead')}
              </TextLink>
            )}
            <TextLink
              href={`${paths.files()}?dialog=import-budget&item=actual`}
            >
              {t('Open a whole budget from Actual')}
            </TextLink>
          </Inline>
        </Stack>
      </FileDrop>
    </PageLayout>
  );
}
