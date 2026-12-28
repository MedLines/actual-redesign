import { useTranslation } from 'react-i18next';

import { useOpenSample } from '../fromActual/useOpenSample';

import { StatusPage } from './StatusPage';

import {
  type BudgetSourceError,
  type BudgetSourceErrorCode,
  usePending,
  useTakeOver,
} from '@/data';
import { Button } from '@/design-system';

const elsewhere = [
  'budget-in-use',
  'budget-moved',
  'tab-not-answering',
] as const satisfies readonly BudgetSourceErrorCode[];
type Elsewhere = (typeof elsewhere)[number];

export function isElsewhere(
  error: BudgetSourceError,
): error is BudgetSourceError & { code: Elsewhere } {
  return elsewhere.some(code => code === error.code);
}

/** For a budget that another tab has open. It can come here with one press. */
export function BudgetElsewherePage({ code }: { code: Elsewhere }) {
  const { t } = useTranslation();
  const openSample = useOpenSample();
  const takeOver = usePending(useTakeOver());
  const words = {
    'budget-in-use': {
      title: t('This budget is open in another tab'),
      text: t(
        'A budget can be open in one tab at a time, so that no change gets lost. You can move it to this tab. The other tab saves its work first.',
      ),
    },
    'budget-moved': {
      title: t('This budget moved to another tab'),
      text: t(
        'Everything you changed here is saved. You can go on in the other tab, or move the budget back.',
      ),
    },
    'tab-not-answering': {
      title: t('The other tab did not answer'),
      text: t(
        'Close the other tabs that have this app open, then try again here.',
      ),
    },
  }[code];
  return (
    <StatusPage
      icon="folder"
      title={words.title}
      actions={
        <>
          <Button
            isDisabled={takeOver.isPending}
            onPress={() => void openSample()}
          >
            {t('Back to the sample')}
          </Button>
          <Button
            variant="main"
            isDisabled={takeOver.isPending}
            onPress={() => {
              // What went wrong comes back as the next page.
              takeOver.run(undefined).catch(() => undefined);
            }}
          >
            {takeOver.isPending
              ? t('Opening…')
              : code === 'tab-not-answering'
                ? t('Try again')
                : t('Use it here')}
          </Button>
        </>
      }
    >
      {words.text}
    </StatusPage>
  );
}
