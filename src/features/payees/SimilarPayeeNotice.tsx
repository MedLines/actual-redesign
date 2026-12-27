import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { findSimilarPayees } from './similarPayees';
import { useMergePayees } from './useMergePayees';
import type { PayeeWithTotals } from './usePayeeTotals';

import {
  useDevicePreferences,
  useIsReadOnly,
  usePreferenceActions,
} from '@/data';
import {
  Button,
  Card,
  CategoryIcon,
  Inline,
  Text,
  theme,
  toast,
} from '@/design-system';
import { useUndoToast } from '@/features/shared';

type SimilarPayeeNoticeProps = {
  payees: readonly PayeeWithTotals[];
  onMerged: (id: string) => void;
};

const noticeClass = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[12],
  padding: `0 ${theme.space[4]} 0 ${theme.space[16]}`,
});
const namesClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: theme.space[8],
  minWidth: 0,
});

/** Offers to make one payee of two names for the same shop. */
export function SimilarPayeeNotice({
  payees,
  onMerged,
}: SimilarPayeeNoticeProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const mergePayees = useMergePayees();
  const showUndoToast = useUndoToast();
  if (!preferences || isReadOnly) return null;
  const keptApart = preferences['payees.keptApart'];
  const similar = findSimilarPayees(payees, keptApart);
  if (!similar) return null;
  const { payee, target } = similar;

  const merge = async () => {
    await mergePayees(target, [payee], true);
    onMerged(target.id);
    showUndoToast(
      t('{{name}} is now {{target}}, also next time', {
        name: payee.name,
        target: target.name,
      }),
    );
  };
  const keepApart = async () => {
    await setDevicePreferences({
      'payees.keptApart': [...keptApart, payee.id],
    });
    toast({
      text: t('{{name}} stays separate', { name: payee.name }),
      action: {
        label: t('Undo'),
        onPress: () =>
          void setDevicePreferences({ 'payees.keptApart': keptApart }),
      },
    });
  };

  return (
    <Card inset="rows">
      <div className={noticeClass}>
        <span className={namesClass}>
          <CategoryIcon icon="store" hue="plum" look="solid" size={28} />
          <span>
            <Text weight="medium">{payee.name}</Text>{' '}
            <Text tone="mid">
              {t('looks like {{target}}', { target: target.name })}
            </Text>
          </span>
        </span>
        <Inline>
          <Button size="small" onPress={() => void keepApart()}>
            {t('Not the same')}
          </Button>
          <Button size="small" variant="main" onPress={() => void merge()}>
            {t('Merge')}
          </Button>
        </Inline>
      </div>
    </Card>
  );
}
