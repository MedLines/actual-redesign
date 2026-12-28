import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { css } from '@emotion/css';

import { ActionRow } from './ActionRow';
import { ImportDialog } from './importing/ImportDialog';

import { useSampleReset } from '@/data';
import {
  Arrival,
  Button,
  CategoryBar,
  Heading,
  Inline,
  Text,
  TextLink,
  theme,
} from '@/design-system';
import { CreditLine } from '@/features/shared';
import { paths, useDialog } from '@/navigation';

const { space } = theme;
const pageClass = css({
  display: 'grid',
  // The credit stays at the bottom, and the rest in the middle above it.
  gridTemplateRows: '1fr auto',
  placeItems: 'center',
  gap: space[32],
  minHeight: '100dvh',
  padding: `${space[20]} ${space[20]} ${space[32]}`,
});
// As wide as its words, so the buttons are not wider on a phone.
const middleClass = css({ width: 'max-content', maxWidth: '100%' });
const barsClass = css({ display: 'grid', gap: space[8], width: '200px' });
const startClass = css({
  display: 'grid',
  justifyItems: 'center',
  gap: space[24],
  width: '100%',
});
const wordsClass = css({
  display: 'grid',
  justifyItems: 'center',
  gap: space[8],
});

/** The first page of someone who has no budget yet. */
export function WelcomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const openDemo = useSampleReset();
  const importBudget = useDialog('import-budget');
  return (
    <main className={pageClass}>
      <div className={middleClass}>
        <Arrival>
          <div className={barsClass} aria-hidden>
            <CategoryBar size="large" hue="leaf" share={0.72} />
            <CategoryBar size="large" hue="sky" share={0.46} />
            <CategoryBar size="large" hue="amber" share={0.88} />
          </div>
          <div className={startClass}>
            <div className={wordsClass}>
              <Heading level={1} isLight>
                {t('Actual, redesigned')}
              </Heading>
              <Text tone="mid" weight="medium">
                {t('An unofficial redesign of Actual Budget.')}
              </Text>
              <Text size="small" tone="soft">
                {t('Not made by the Actual team.')}
              </Text>
            </div>
            <ActionRow>
              {openDemo && (
                <Button
                  variant="main"
                  onPress={async () => {
                    await openDemo();
                    void navigate(paths.budget());
                  }}
                >
                  {t('Try the demo')}
                </Button>
              )}
              <Button onPress={() => importBudget.open('actual')}>
                {t('Open your Actual budget')}
              </Button>
            </ActionRow>
          </div>
          <div className={wordsClass}>
            <Inline gap={12} justify="center">
              <Text tone="dim" weight="medium">
                {t('Coming from YNAB?')}
              </Text>
              <TextLink onPress={() => importBudget.open()}>
                {t('Import my budget')}
              </TextLink>
            </Inline>
            <TextLink href={paths.newBudget()}>
              {t('Create an empty budget')}
            </TextLink>
          </div>
        </Arrival>
      </div>
      <CreditLine look="buttons" />
      <ImportDialog />
    </main>
  );
}
