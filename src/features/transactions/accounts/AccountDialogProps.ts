import type { Account } from '@/data';

export type AccountDialogProps = {
  account: Account;
  isOpen: boolean;
  onClose: () => void;
};
