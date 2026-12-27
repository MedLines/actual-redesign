import { useTranslation } from 'react-i18next';

import { FileMenu } from './FileMenu';
import { useFileState } from './useFileState';
import { useOpenFile } from './useOpenFile';

import { type BudgetFile, useBudgetFiles } from '@/data';
import {
  CategoryIcon,
  type Hue,
  Icon,
  Inline,
  ListItem,
  Text,
} from '@/design-system';

type FileRowProps = {
  file: BudgetFile;
  hue: Hue;
  isOpen: boolean;
};

export function FileRow({ file, hue, isOpen }: FileRowProps) {
  const { t } = useTranslation();
  const { icon, words } = useFileState()(file.state);
  const { data: files = [] } = useBudgetFiles();
  // Beside a budget of your own it has to be clear which ones are not.
  const isMarkedSample =
    file.state !== 'read-only' &&
    files.some(({ state }) => state === 'read-only');
  const { run: open, isPending } = useOpenFile();
  const openLabel = isPending ? t('Opening…') : isOpen ? t('Open now') : null;
  return (
    <ListItem
      picture={<CategoryIcon hue={hue} name={file.name} size={40} />}
      size="large"
      name={
        <Text size="title" weight="medium" wrap="truncate">
          {file.name}
        </Text>
      }
      detail={
        isMarkedSample ? (
          t('Sample')
        ) : (
          <Inline gap={16}>
            <Inline gap={4}>
              <Icon name={icon} size={14} />
              {words}
            </Inline>
            {file.encryptKeyId && (
              <Inline gap={4}>
                <Icon name="lock" size={14} />
                {t('Encrypted')}
              </Inline>
            )}
          </Inline>
        )
      }
      end={<FileMenu file={file} isOpen={isOpen} />}
      state={
        openLabel && (
          <Text size="small" tone="soft" weight="medium" wrap="none">
            {openLabel}
          </Text>
        )
      }
      onPress={() => void open(file)}
    />
  );
}
