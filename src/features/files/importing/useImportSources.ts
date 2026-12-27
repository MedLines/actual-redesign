import { useTranslation } from 'react-i18next';

import type { ImportSourceType } from '@/data';

type ImportSourceGuide = {
  id: ImportSourceType;
  name: string;
  /** What to do before there is a file to choose. */
  steps: string[];
  guide: string | null;
  chooseLabel: string;
  accepts: string[];
  invalidText: string;
};

/** The apps a whole budget can come from, and how to get it out of them. */
export function useImportSources(): ImportSourceGuide[] {
  const { t } = useTranslation();
  return [
    {
      id: 'ynab5',
      name: t('YNAB'),
      steps: [
        t(
          'Get your budget as a JSON file, with the YNAB API or with an exporter made by the community',
        ),
        t('Choose that file here'),
      ],
      guide: 'https://actualbudget.org/docs/migration/nynab',
      chooseLabel: t('Choose JSON file'),
      accepts: ['.json'],
      invalidText: t(
        'This file is not valid. Choose a JSON file exported from YNAB.',
      ),
    },
    {
      id: 'ynab4',
      name: t('YNAB4'),
      steps: [
        t('Find your YNAB folder, usually in Documents'),
        t('Compress the folder that ends in .ynab4 into a zip'),
        t('Choose the zip here'),
      ],
      guide: 'https://actualbudget.org/docs/migration/ynab4',
      chooseLabel: t('Choose zip file'),
      accepts: ['.zip'],
      invalidText: t(
        'This file is not valid. Choose the zip of your .ynab4 folder.',
      ),
    },
    {
      id: 'actual',
      name: t('Actual'),
      steps: [
        t('Open your budget in Actual and go to Settings'),
        t('Under Export, press Export data'),
        t('Choose the zip that it saved'),
      ],
      guide: null,
      chooseLabel: t('Choose zip file'),
      accepts: ['.zip'],
      invalidText: t(
        'This file is not valid. Choose a zip exported from Actual.',
      ),
    },
  ];
}
