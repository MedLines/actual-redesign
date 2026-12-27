import { useTranslation } from 'react-i18next';

import type { ImportDraft } from './useImportDraft';

import type { ImportAmountMode, ImportMapping, ImportRow } from '@/data';
import { Select, SettingRow, TextField } from '@/design-system';

type ColumnSettingsProps = {
  draft: ImportDraft;
  columns: readonly string[];
  rows: readonly ImportRow[];
};

const NONE = '';

const noColumns: ImportMapping = {
  date: null,
  payee: null,
  notes: null,
  category: null,
  amount: null,
  inflow: null,
  outflow: null,
  inOut: null,
};

/** Which column of the file is the date, the payee and so on, each with an example. */
export function ColumnSettings({ draft, columns, rows }: ColumnSettingsProps) {
  const { t } = useTranslation();
  const { settings, changeSettings } = draft;
  const { amountMode } = settings;
  const mapping = settings.mapping ?? noColumns;

  const amountFields: Record<
    ImportAmountMode,
    { id: keyof ImportMapping; label: string }[]
  > = {
    single: [{ id: 'amount', label: t('Amount') }],
    split: [
      { id: 'outflow', label: t('Money out') },
      { id: 'inflow', label: t('Money in') },
    ],
    'in-out': [
      { id: 'amount', label: t('Amount') },
      { id: 'inOut', label: t('In or out') },
    ],
  };
  const fields = [
    { id: 'date' as const, label: t('Date') },
    { id: 'payee' as const, label: t('Payee') },
    { id: 'notes' as const, label: t('Notes') },
    { id: 'category' as const, label: t('Category') },
    ...amountFields[amountMode],
  ];
  const exampleOf = (column: string | null) =>
    rows.find(row => row[column ?? NONE])?.[column ?? NONE];
  return (
    <>
      {fields.map(({ id, label }) => (
        <SettingRow key={id} label={label} description={exampleOf(mapping[id])}>
          <Select
            isLabelHidden
            look="quiet"
            label={label}
            value={mapping[id] ?? NONE}
            options={[
              { id: NONE, label: t('Not in the file') },
              ...columns.map(column => ({ id: column, label: column })),
            ]}
            onChange={column =>
              changeSettings({ mapping: { ...mapping, [id]: column || null } })
            }
          />
        </SettingRow>
      ))}
      {amountMode === 'in-out' && (
        <SettingRow label={t('Money out says')}>
          <TextField
            isLabelHidden
            label={t('Money out says')}
            value={settings.outValue}
            onChange={outValue => changeSettings({ outValue })}
          />
        </SettingRow>
      )}
      <SettingRow label={t('Amounts are in')}>
        <Select
          isLabelHidden
          look="quiet"
          label={t('Amounts are in')}
          value={amountMode}
          options={[
            { id: 'single', label: t('One column') },
            { id: 'split', label: t('Two columns, in and out') },
            { id: 'in-out', label: t('One column, and one says in or out') },
          ]}
          onChange={mode => changeSettings({ amountMode: mode })}
        />
      </SettingRow>
    </>
  );
}
