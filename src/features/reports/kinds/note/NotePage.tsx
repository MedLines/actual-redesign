import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChoiceSetting } from '../../settings/ChoiceSetting';
import { WideSetting } from '../../settings/WideSetting';
import { ReportLayout } from '../../shared/ReportLayout';
import type { ReportPageProps } from '../../shared/reportProps';

import { type NoteMeta, NoteView } from './NoteView';

import { useIsReadOnly } from '@/data';
import { TextArea } from '@/design-system';

export function NotePage({ meta, onChange, frame }: ReportPageProps<NoteMeta>) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const [text, setText] = useState(meta.content);
  return (
    <ReportLayout
      frame={frame}
      settings={
        isReadOnly ? undefined : (
          <>
            <WideSetting>
              <TextArea
                label={t('Text')}
                isLabelHidden
                rows={6}
                value={text}
                onChange={setText}
                onCommit={content => {
                  if (content !== meta.content) onChange({ content });
                }}
              />
            </WideSetting>
            <ChoiceSetting
              label={t('Text position')}
              value={meta.text_align ?? 'left'}
              choices={[
                { id: 'left', label: t('Left') },
                { id: 'center', label: t('Center') },
                { id: 'right', label: t('Right') },
              ]}
              onChange={text_align => onChange({ text_align })}
            />
          </>
        )
      }
      explanation={t(
        'Anything you want next to the numbers. It can have headings, lists, links and bold text, written as Markdown.',
      )}
    >
      <NoteView meta={{ ...meta, content: text }} />
    </ReportLayout>
  );
}
