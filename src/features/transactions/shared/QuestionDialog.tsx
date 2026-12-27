import { useTranslation } from 'react-i18next';

import { Button, Dialog, Text } from '@/design-system';

export type Question = {
  title: string;
  /** What will happen. */
  text: string;
  /** The button that goes on. */
  yes: string;
  /** The other one, `Cancel` unless set. */
  no?: string;
};

/** `null` is walking away from the question. */
export type Answer = 'yes' | 'no' | null;

type QuestionDialogProps = {
  question: Question;
  isOpen: boolean;
  onAnswer: (answer: Answer) => void;
};

export function QuestionDialog({
  question,
  isOpen,
  onAnswer,
}: QuestionDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      kind="alert"
      title={question.title}
      isOpen={isOpen}
      onOpenChange={() => onAnswer(null)}
      actions={
        <>
          <Button size="large" onPress={() => onAnswer('no')}>
            {question.no ?? t('Cancel')}
          </Button>
          <Button variant="main" size="large" onPress={() => onAnswer('yes')}>
            {question.yes}
          </Button>
        </>
      }
    >
      <Text as="p" tone="mid">
        {question.text}
      </Text>
    </Dialog>
  );
}
