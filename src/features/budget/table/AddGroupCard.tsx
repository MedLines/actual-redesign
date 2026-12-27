import { useTranslation } from 'react-i18next';

import { budgetDialogs } from '../shared/budgetDialogs';

import { Button, Card } from '@/design-system';
import { useDialog } from '@/navigation';

export function AddGroupCard() {
  const { t } = useTranslation();
  const { open } = useDialog(budgetDialogs.addGroup);
  return (
    <Card inset="rows">
      <Button variant="quiet" icon="plus" onPress={() => open()}>
        {t('Add group')}
      </Button>
    </Card>
  );
}
