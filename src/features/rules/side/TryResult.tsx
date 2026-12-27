import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useRuleSummary } from '../text/useRuleSummary';

import {
  useAccounts,
  useCategoryGroups,
  useDates,
  usePayees,
  useRules,
  useRuleTest,
} from '@/data';
import {
  CategoryIcon,
  ItemList,
  ListItem,
  Stack,
  StepList,
} from '@/design-system';
import { PaidAmount, useCategoryPicture } from '@/features/shared';

// The height of two rules and what comes out, so the card below stays in its place.
const waitingClass = css({ height: '132px' });

type TryResultProps = {
  payee: string;
  /** Whole cents, as a payment above zero. */
  amount: number;
};

/** The rules that run for a payment, one after the other, and what comes out. */
export function TryResult({ payee, amount }: TryResultProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const { data: accounts = [] } = useAccounts();
  const { data: payees = [] } = usePayees();
  const { data: groups = [] } = useCategoryGroups();
  const { data: rules = [] } = useRules();
  const summaryOf = useRuleSummary();
  const pictureOf = useCategoryPicture();
  const account = accounts.find(
    ({ closed, offbudget }) => !closed && !offbudget,
  );
  const { data: test } = useRuleTest(account?.id ?? '', {
    date: today,
    amount: -amount,
    payee_name: payee,
    imported_payee: payee,
  });
  if (!test) return <div className={waitingClass} />;

  const { transaction, ruleIds } = test;
  const ran = ruleIds.flatMap(id => rules.find(rule => rule.id === id) ?? []);
  const category = transaction.category ?? null;
  const picture = pictureOf(category);
  const name =
    payees.find(({ id }) => id === transaction.payee)?.name ??
    (transaction.payee_name || payee || t('No payee'));
  return (
    <div role="status">
      <Stack gap={12}>
        {ran.length > 0 && (
          <StepList
            steps={ran.map(rule => {
              const { text, hue, icon } = summaryOf(rule).result;
              return {
                id: rule.id,
                content: text,
                picture: <CategoryIcon hue={hue} icon={icon} name={text} />,
              };
            })}
          />
        )}
        <ItemList label={t('Result')}>
          <ListItem
            tint={picture.hue}
            picture={<CategoryIcon {...picture} name={name} size={30} />}
            name={name}
            detail={
              groups
                .flatMap(({ categories }) => categories)
                .find(({ id }) => id === category)?.name ?? t('No category yet')
            }
            state={<PaidAmount value={transaction.amount} fraction="auto" />}
          />
        </ItemList>
      </Stack>
    </div>
  );
}
