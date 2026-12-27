import { useTranslation } from 'react-i18next';

import type { PayeeGroup } from './payeeGroups';
import { PayeePicture } from './PayeePicture';
import { usePayeeGroupTitle } from './usePayeeGroupTitle';

import {
  Card,
  CardHeader,
  CategoryBar,
  ItemList,
  ListItem,
} from '@/design-system';
import { PaidAmount, useCategoryPicture } from '@/features/shared';

type PayeeListProps = {
  groups: readonly PayeeGroup[];
  onOpen: (id: string) => void;
};

/** The payees on a phone. */
export function PayeeList({ groups, onOpen }: PayeeListProps) {
  const { t } = useTranslation();
  const titleOf = usePayeeGroupTitle();
  const pictureOf = useCategoryPicture();
  return groups.map(({ id, payees, total }) => (
    <Card key={id} inset="list">
      <CardHeader
        title={titleOf(id)}
        amount={id === 'unused' ? undefined : Math.abs(total)}
      />
      <ItemList label={titleOf(id)}>
        {payees.map(payee => (
          <ListItem
            key={payee.id}
            picture={<PayeePicture payee={payee} size={30} />}
            name={payee.name}
            detail={
              payee.count === 0
                ? t('Never used')
                : t('{{count}} payments', {
                    count: payee.count,
                    defaultValue_one: '{{count}} payment',
                  })
            }
            state={payee.count > 0 && <PaidAmount value={payee.total} />}
            bar={
              payee.count > 0 && (
                <CategoryBar
                  hue={pictureOf(payee.usualCategory).hue}
                  share={payee.share}
                  rest="none"
                />
              )
            }
            onPress={() => onOpen(payee.id)}
          />
        ))}
      </ItemList>
    </Card>
  ));
}
