import { useTranslation } from 'react-i18next';

import { useBankProblem } from '../useBankProblem';
import { useFixBank } from '../useFixBank';
import { useLastSync } from '../useLastSync';

import type { Account } from '@/data';
import { Button, Dialog, Text, TextLink } from '@/design-system';
import { useDialog } from '@/navigation';

type BankProblemDialogProps = {
  account: Account;
  isOpen: boolean;
  onClose: () => void;
};

/** Why a bank did not answer, since when, and what helps. */
export function BankProblemDialog({
  account,
  isOpen,
  onClose,
}: BankProblemDialogProps) {
  const { t } = useTranslation();
  const problem = useBankProblem()(account);
  const fix = useFixBank();
  const lastSync = useLastSync();
  const unlink = useDialog('unlink-bank');
  if (!problem) return null;
  return (
    <Dialog
      title={t('{{name}}: {{problem}}', {
        name: account.name,
        problem: problem.title,
      })}
      size="medium"
      isOpen={isOpen}
      onOpenChange={onClose}
      actions={
        <>
          <Button
            size="large"
            tone="danger"
            onPress={() => unlink.open(account.id)}
          >
            {t('Unlink')}
          </Button>
          <Button
            variant="main"
            size="large"
            onPress={() => {
              if (problem.fix === 'sync') onClose();
              fix(account, problem.fix);
            }}
          >
            {problem.fixLabel}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {problem.text}
      </Text>
      {account.last_sync && (
        <Text as="p" tone="mid">
          {t('Last synced: {{time}}', { time: lastSync(account.last_sync) })}
        </Text>
      )}
      {problem.help && (
        <TextLink href={problem.help.url} isExternal>
          {problem.help.label}
        </TextLink>
      )}
    </Dialog>
  );
}
