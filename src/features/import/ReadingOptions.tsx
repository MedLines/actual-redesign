import { useTranslation } from 'react-i18next';

import { SwitchRow } from './SwitchRow';
import type { ImportDraft } from './useImportDraft';

import {
  importDateFormats,
  type ParsedFile,
  type ParseFileOptions,
  type TextEncoding,
} from '@/data';
import { NumberField, Select, SettingRow } from '@/design-system';

type ReadingOptionsProps = { draft: ImportDraft; parsed: ParsedFile };

const AUTO = 'auto' as const;

/** What to know about the file before it can be read. */
export function ReadingOptions({ draft, parsed }: ReadingOptionsProps) {
  const { t } = useTranslation();
  const { settings, changeSettings, chosenDateFormat, file } = draft;
  const { fileOptions } = settings;
  const change = (options: ParseFileOptions) =>
    changeSettings({ fileOptions: { ...fileOptions, ...options } });
  const extension = file.name.split('.').at(-1)?.toLowerCase() ?? '';
  const isText = ['csv', 'tsv', 'qif'].includes(extension);
  const hasRows = parsed.kind === 'rows';
  const foundByItself: { id: typeof AUTO; label: string } = {
    id: AUTO,
    label: t('Found by itself'),
  };

  const dateNames = {
    'yyyy mm dd': t('Year, month, day'),
    'yy mm dd': t('Short year, month, day'),
    'mm dd yyyy': t('Month, day, year'),
    'mm dd yy': t('Month, day, short year'),
    'dd mm yyyy': t('Day, month, year'),
    'dd mm yy': t('Day, month, short year'),
  };
  const encodings: { id: TextEncoding; label: string }[] = [
    foundByItself,
    { id: 'utf-8', label: t('UTF-8') },
    { id: 'utf-16le', label: t('UTF-16') },
    { id: 'windows-1252', label: t('Windows-1252') },
    { id: 'iso-8859-1', label: t('ISO-8859-1') },
  ];
  return (
    <>
      {(hasRows || parsed.hasOwnDates) && (
        <SettingRow label={t('Dates are written')}>
          <Select
            isLabelHidden
            look="quiet"
            label={t('Dates are written')}
            value={chosenDateFormat ?? AUTO}
            options={[
              foundByItself,
              ...importDateFormats.map(id => ({ id, label: dateNames[id] })),
            ]}
            onChange={id =>
              changeSettings({ dateFormat: id === AUTO ? null : id })
            }
          />
        </SettingRow>
      )}
      {extension === 'csv' && (
        <SettingRow label={t('Columns are split by')}>
          <Select
            isLabelHidden
            look="quiet"
            label={t('Columns are split by')}
            value={fileOptions.delimiter ?? AUTO}
            options={[
              foundByItself,
              { id: ',', label: t('Comma') },
              { id: ';', label: t('Semicolon') },
              { id: '\t', label: t('Tab') },
              { id: '|', label: t('Bar') },
            ]}
            onChange={id => change({ delimiter: id === AUTO ? undefined : id })}
          />
        </SettingRow>
      )}
      {hasRows && (
        <>
          <SwitchRow
            label={t('First line has the names')}
            isSelected={fileOptions.hasHeaderRow ?? true}
            onChange={hasHeaderRow => change({ hasHeaderRow })}
          />
          <SettingRow label={t('Skip lines at the top')}>
            <NumberField
              isLabelHidden
              label={t('Skip lines at the top')}
              min={0}
              value={fileOptions.skipStartLines ?? 0}
              onChange={count => change({ skipStartLines: count ?? 0 })}
            />
          </SettingRow>
          <SettingRow label={t('Skip lines at the end')}>
            <NumberField
              isLabelHidden
              label={t('Skip lines at the end')}
              min={0}
              value={fileOptions.skipEndLines ?? 0}
              onChange={count => change({ skipEndLines: count ?? 0 })}
            />
          </SettingRow>
        </>
      )}
      {isText && (
        <SettingRow label={t('Letters are written in')}>
          <Select
            isLabelHidden
            look="quiet"
            label={t('Letters are written in')}
            value={fileOptions.encoding ?? AUTO}
            options={encodings}
            onChange={encoding => change({ encoding })}
          />
        </SettingRow>
      )}
      {!hasRows && (
        <SwitchRow
          label={t('Swap payee and memo')}
          isSelected={fileOptions.swapPayeeAndMemo ?? false}
          onChange={swapPayeeAndMemo => change({ swapPayeeAndMemo })}
        />
      )}
      {(extension === 'ofx' || extension === 'qfx') && (
        <SwitchRow
          label={t('Use the memo when the payee is missing')}
          isSelected={fileOptions.fallbackMissingPayeeToMemo ?? true}
          onChange={fallbackMissingPayeeToMemo =>
            change({ fallbackMissingPayeeToMemo })
          }
        />
      )}
    </>
  );
}
