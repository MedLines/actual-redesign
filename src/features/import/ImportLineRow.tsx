import { useTranslation } from 'react-i18next';

import type { ImportLine } from './importLines';
import { LineControl } from './LineControl';
import { LineRow } from './LineRow';
import type { ImportDraft } from './useImportDraft';
import { useLineText } from './useLineText';

import { CategoryIcon, Checkbox } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type ImportLineRowProps = {
  line: ImportLine;
  draft: ImportDraft;
  accountId: string | null;
};

/** A line that could be read, and what to do with it. */
export function ImportLineRow({ line, draft, accountId }: ImportLineRowProps) {
  const { t } = useTranslation();
  const pictureOf = useCategoryPicture();
  const { row, candidate, choice, group } = line;
  const { name, detail } = useLineText()(line);
  return (
    <LineRow
      check={
        group === 'new' && (
          <Checkbox
            look="row"
            label={t('Import {{name}}', { name })}
            isSelected={choice === 'add'}
            onChange={isSelected =>
              draft.choose(row, isSelected ? 'add' : 'skip')
            }
          />
        )
      }
      date={candidate.date}
      picture={
        <CategoryIcon {...pictureOf(draft.categoryOf(line))} size={26} />
      }
      name={name}
      detail={detail}
      amount={candidate.amount}
      isDimmed={choice === 'skip'}
      control={
        <LineControl
          line={line}
          draft={draft}
          accountId={accountId}
          name={name}
        />
      }
    />
  );
}
