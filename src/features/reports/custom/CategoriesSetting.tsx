import { useTranslation } from 'react-i18next';

import { useCategoryPickGroups } from '../settings/useCategoryPickGroups';

import { CategoriesDialog } from './CategoriesDialog';
import { readLeftOut, withLeftOut } from './pickedCategories';

import type { NewCustomReport } from '@/data';
import { Button, SettingRow } from '@/design-system';
import { useAfterClose, useFormDialog } from '@/navigation';

type CategoriesSettingProps = {
  report: NewCustomReport;
  onChange: (changes: Partial<NewCustomReport>) => void;
};

/** Which categories a report counts, and what it counts beside them. */
export function CategoriesSetting({
  report,
  onChange,
}: CategoriesSettingProps) {
  const { t } = useTranslation();
  const dialog = useFormDialog('categories');
  const afterClose = useAfterClose(dialog.isOpen);
  const groups = useCategoryPickGroups({ hasIncome: true, hasHidden: true });
  const ids = groups.flatMap(({ items }) => items.map(({ id }) => id));
  const { categoryIds, hasTransfers, own } = readLeftOut(report);
  const picked = ids.filter(id => !categoryIds.includes(id));
  return (
    <SettingRow label={t('Categories')}>
      <Button
        variant="field"
        endIcon="chevron-down"
        onPress={() => dialog.open()}
      >
        {picked.length === ids.length
          ? t('All')
          : t('{{picked}} of {{total}}', {
              picked: picked.length,
              total: ids.length,
            })}
      </Button>
      <CategoriesDialog
        key={dialog.key}
        groups={groups}
        value={picked}
        extras={{ ...report, hasTransfers }}
        isOpen={dialog.isOpen}
        onClose={dialog.close}
        onSave={(next, { hasTransfers: hasThem, ...extras }) =>
          afterClose(() =>
            onChange({
              ...withLeftOut(
                {
                  categoryIds: ids.filter(id => !next.includes(id)),
                  hasTransfers: hasThem,
                },
                { conditions: own, conditionsOp: report.conditionsOp },
              ),
              ...extras,
            }),
          )
        }
      />
    </SettingRow>
  );
}
