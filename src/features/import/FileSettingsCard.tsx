import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { ColumnSettings } from './ColumnSettings';
import { ImportOptions } from './ImportOptions';
import { ReadingOptions } from './ReadingOptions';
import type { ImportDraft } from './useImportDraft';

import type { ParsedFile } from '@/data';
import { Card, CardHeader, media, Segmented, theme } from '@/design-system';

type FileSettingsCardProps = { draft: ImportDraft; parsed: ParsedFile };

const headClass = css({
  display: 'grid',
  justifyContent: 'start',
  padding: `${theme.space[8]} ${theme.space[20]}`,
  [media.phone]: { paddingInline: theme.space[16] },
});

/** How the file is read. Only a file with columns has to be told which is which. */
export function FileSettingsCard({ draft, parsed }: FileSettingsCardProps) {
  const { t } = useTranslation();
  const [part, setPart] = useState<'columns' | 'options'>('columns');
  const hasColumns = parsed.kind === 'rows';
  return (
    <Card isStretched inset="rows" label={t('How the file is read')}>
      <div className={headClass}>
        {hasColumns ? (
          <Segmented
            label={t('How the file is read')}
            value={part}
            choices={[
              { id: 'columns', label: t('Columns') },
              { id: 'options', label: t('Options') },
            ]}
            onChange={setPart}
          />
        ) : (
          <CardHeader look="plain" title={t('Options')} />
        )}
      </div>
      {hasColumns && part === 'columns' ? (
        <ColumnSettings
          draft={draft}
          columns={parsed.columns}
          rows={parsed.rows}
        />
      ) : (
        <>
          <ReadingOptions draft={draft} parsed={parsed} />
          <ImportOptions draft={draft} />
        </>
      )}
    </Card>
  );
}
