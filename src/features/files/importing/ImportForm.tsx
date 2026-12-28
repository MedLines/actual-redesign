import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { RealMoneyNotice } from '../RealMoneyNotice';

import { useImportSources } from './useImportSources';

import {
  BudgetSourceError,
  type ImportedBudget,
  useFileActions,
  usePending,
} from '@/data';
import {
  Button,
  Dialog,
  FileButton,
  Icon,
  Notice,
  Segmented,
  StepList,
  Text,
  TextLink,
  theme,
} from '@/design-system';

type ImportFormProps = {
  /** The app that is chosen at first. */
  firstSource: string | null;
  isOpen: boolean;
  onImported: (budget: ImportedBudget) => void;
  onClose: () => void;
};

/** The icon stands at the first line. */
const privacyClass = css({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: theme.space[8],
  '& > svg': { marginBlockStart: theme.space[2] },
});

export function ImportForm({
  firstSource,
  isOpen,
  onImported,
  onClose,
}: ImportFormProps) {
  const { t } = useTranslation();
  const { importBudget } = useFileActions();
  // A budget of Actual has its own button, so it does not stand between the others.
  const isFromActual = firstSource === 'actual';
  const sources = useImportSources().filter(
    ({ id }) => (id === 'actual') === isFromActual,
  );
  const [first] = sources;
  const [chosen, setChosen] = useState(firstSource);
  const source = sources.find(({ id }) => id === chosen) ?? first;
  const bringIn = usePending(async (file: File) => {
    if (!source) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    onImported(
      await importBudget(bytes, { type: source.id, filename: file.name }),
    );
  });
  if (!source) return null;

  const problemText = () => {
    const { error } = bringIn;
    const code = error instanceof BudgetSourceError ? error.code : null;
    if (code === 'invalid-file') return source.invalidText;
    if (code === 'no-room') {
      return t(
        'This browser is out of room. Delete a budget you do not need, then try again.',
      );
    }
    return t('The import did not work. Nothing has changed.');
  };
  return (
    <Dialog
      title={isFromActual ? t('Open your Actual budget') : t('Import a budget')}
      size="medium"
      isOpen={isOpen}
      onOpenChange={() => {
        // It cannot be stopped half way.
        if (!bringIn.isPending) onClose();
      }}
      actions={
        <>
          <Button size="large" isDisabled={bringIn.isPending} onPress={onClose}>
            {t('Cancel')}
          </Button>
          {bringIn.isPending ? (
            <Button variant="main" size="large" isDisabled>
              {isFromActual ? t('Opening…') : t('Importing…')}
            </Button>
          ) : (
            <FileButton
              variant="main"
              size="large"
              accepts={source.accepts}
              onChoose={file => {
                // What went wrong stands in the dialog.
                bringIn.run(file).catch(() => undefined);
              }}
            >
              {source.chooseLabel}
            </FileButton>
          )}
        </>
      }
    >
      {!isFromActual && <RealMoneyNotice />}
      {sources.length > 1 && (
        <Segmented
          isFullWidth
          label={t('From')}
          value={source.id}
          choices={sources.map(({ id, name }) => ({ id, label: name }))}
          onChange={id => {
            bringIn.reset();
            setChosen(id);
          }}
        />
      )}
      <StepList
        steps={source.steps.map(step => ({ id: step, content: step }))}
      />
      {isFromActual && (
        <div className={privacyClass}>
          <Icon name="lock" size={16} />
          <Text tone="mid">
            {t(
              'It opens in this browser only and is never uploaded. You change a copy, so your budget in Actual stays as it is.',
            )}
          </Text>
        </div>
      )}
      {source.guide && (
        <TextLink href={source.guide} isExternal>
          {t('Read the guide')}
        </TextLink>
      )}
      {bringIn.error && <Notice hue="red">{problemText()}</Notice>}
    </Dialog>
  );
}
