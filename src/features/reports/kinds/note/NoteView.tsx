import { useTranslation } from 'react-i18next';

import { EmptyState, Markdown } from '@/design-system';

export type NoteMeta = {
  content: string;
  text_align?: 'left' | 'right' | 'center';
};

const alignments = { left: 'start', center: 'center', right: 'end' } as const;

/** Words of your own beside the numbers. */
export function NoteView({ meta }: { meta: NoteMeta }) {
  const { t } = useTranslation();
  return meta.content.trim() === '' ? (
    <EmptyState>{t('Nothing written yet')}</EmptyState>
  ) : (
    <Markdown align={alignments[meta.text_align ?? 'left']}>
      {meta.content}
    </Markdown>
  );
}
