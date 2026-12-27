import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { DirectionAmount } from '../form/DirectionAmount';
import { PhoneSplitFields } from '../form/PhoneSplitFields';
import { SplitFields } from '../form/SplitFields';
import { useTransactionFields } from '../form/useTransactionFields';
import type { TransactionForm } from '../form/useTransactionForm';

import {
  Button,
  Card,
  Dialog,
  FieldRows,
  Grid,
  Stack,
  useIsPhone,
} from '@/design-system';

type TransactionFormDialogProps = {
  title: string;
  form: TransactionForm;
  submitLabel: string;
  isPending: boolean;
  /** A reconciled one keeps its mark. */
  isLocked?: boolean;
  headerActions?: ReactNode;
  options?: ReactNode;
  isOpen: boolean;
  onSubmit: () => void;
  onClose: () => void;
};

/** Everything about one transaction: a page of its own on a phone. */
export function TransactionFormDialog({
  title,
  form,
  submitLabel,
  isPending,
  isLocked = false,
  headerActions,
  options,
  isOpen,
  onSubmit,
  onClose,
}: TransactionFormDialogProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const isSplit = form.draft.parts.length > 0;
  const { payee, category, account, date, notes, cleared } =
    useTransactionFields(form, { isLocked, isPhone });
  const amount = <DirectionAmount form={form} autoFocus={!isPhone} />;
  const splitButton = !isSplit && (
    <Button icon="split" isFullWidth={isPhone} onPress={form.split}>
      {t('Split between categories')}
    </Button>
  );
  return (
    <Dialog
      title={title}
      size={isSplit ? 'wide' : 'medium'}
      phoneLook="page"
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={onSubmit}
      headerActions={headerActions}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isFullWidth
          isDisabled={isPending}
        >
          {isPending ? t('Saving…') : submitLabel}
        </Button>
      }
    >
      {isPhone ? (
        <Stack gap={12}>
          <Card>{amount}</Card>
          <FieldRows>
            {payee}
            {category}
            {account}
            {date}
            {notes}
            {cleared}
          </FieldRows>
          {splitButton}
          {isSplit && <PhoneSplitFields form={form} />}
          {options}
        </Stack>
      ) : (
        <Stack gap={16}>
          {amount}
          {payee}
          <Grid>
            {category}
            {account}
            {date}
            {notes}
          </Grid>
          {isSplit && <SplitFields form={form} />}
          {cleared}
          {options}
          {splitButton}
        </Stack>
      )}
    </Dialog>
  );
}
