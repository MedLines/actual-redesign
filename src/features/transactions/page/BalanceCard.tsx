import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { LoadingLines } from '../shared/LoadingLines';

import type { AccountView } from './accountView';
import { useBalanceFacts } from './useBalanceFacts';

import { AmountSummary, Button, Card, Facts, theme } from '@/design-system';

const buttonClass = css({ marginTop: theme.space[12] });

type BalanceCardProps = {
  view: AccountView;
  /** Only one open account can be compared with its bank. */
  onReconcile?: () => void;
};

export function BalanceCard({ view, onReconcile }: BalanceCardProps) {
  const { t } = useTranslation();
  const known = useBalanceFacts(view);
  if (!known) {
    return (
      <Card>
        <LoadingLines />
      </Card>
    );
  }
  return (
    <Card isStretched>
      <AmountSummary
        title={t('Balance')}
        value={known.balance}
        tone="negative"
      />
      <Facts isStretched facts={known.facts} />
      {onReconcile && (
        <div className={buttonClass}>
          <Button isFullWidth onPress={onReconcile}>
            {t('Reconcile')}
          </Button>
        </div>
      )}
    </Card>
  );
}
