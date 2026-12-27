import { useTranslation } from 'react-i18next';

import { needsAttention } from '../accounts/bankState';
import { usePageNames } from '../sidebar/usePageNames';

import {
  useAccounts,
  useCurrentBudget,
  useDevicePreferences,
  useIsReadOnly,
  usePayees,
  useRules,
  useSchedules,
  useTags,
} from '@/data';
import type { Hue, IconName, TextTone } from '@/design-system';
import { paths } from '@/navigation';

type MoreRow = {
  name: string;
  icon: IconName;
  hue: Hue;
  href: string;
  /** What is going on there, at the end of the line. */
  state?: string;
  stateTone?: TextTone;
};

/** The pages without a tab on a phone. */
export function useMoreRows(): MoreRow[] {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const names = usePageNames();
  const { data: schedules = [] } = useSchedules();
  const { data: payees = [] } = usePayees();
  const { data: rules = [] } = useRules();
  const { data: tags = [] } = useTags();
  const { data: accounts = [] } = useAccounts();
  const { data: budget } = useCurrentBudget();
  const { data: preferences } = useDevicePreferences();

  const due = schedules.filter(
    ({ status }) => status === 'due' || status === 'missed',
  ).length;
  const coming = schedules.filter(({ status }) => status === 'upcoming').length;
  const linked = accounts.filter(
    ({ account_sync_source, closed }) => account_sync_source && !closed,
  );
  const hasBankProblem = linked.some(needsAttention);
  const themes: Record<string, string> = {
    auto: t('Same as the device'),
    light: t('Light'),
    dark: t('Dark'),
    midnight: t('Midnight'),
  };

  return [
    {
      name: names.schedules,
      icon: 'calendar-clock',
      hue: 'amber',
      href: paths.schedules(),
      state:
        due > 0
          ? t('{{count}} due now', { count: due })
          : t('{{count}} coming', { count: coming }),
      stateTone: due > 0 ? 'due' : undefined,
    },
    {
      name: names.payees,
      icon: 'store',
      hue: 'plum',
      href: paths.payees(),
      state: t('{{count}} names', {
        count: payees.filter(({ transfer_acct }) => !transfer_acct).length,
        defaultValue_one: '{{count}} name',
      }),
    },
    {
      name: names.rules,
      icon: 'branch',
      hue: 'leaf',
      href: paths.rules(),
      state:
        rules.length > 0
          ? t('{{count}} running', { count: rules.length })
          : t('None yet'),
    },
    {
      name: names.tags,
      icon: 'tag',
      hue: 'pink',
      href: paths.tags(),
      state: tags.length > 0 ? String(tags.length) : t('None yet'),
    },
    {
      name: names['bank-sync'],
      icon: 'bank',
      hue: 'sky',
      href: paths.banks(),
      state: hasBankProblem
        ? t('Needs attention')
        : linked.length > 0
          ? t('{{count}} linked', { count: linked.length })
          : isReadOnly
            ? t('Not shown here')
            : t('Not linked'),
      stateTone: hasBankProblem ? 'due' : undefined,
    },
    {
      name: t('Budgets'),
      icon: 'folder',
      hue: 'sea',
      href: paths.files(),
      state: budget?.name,
    },
    {
      name: names.settings,
      icon: 'gear',
      hue: 'gray',
      href: paths.settings(),
      state: themes[preferences?.theme ?? 'auto'],
    },
  ];
}
