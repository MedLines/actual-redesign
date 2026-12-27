import { type ReactNode, useCallback, useRef, useState } from 'react';

import { type Answer, type Question, QuestionDialog } from './QuestionDialog';

export type Ask = (question: Question) => Promise<Answer>;

/**
 * Asks something in the middle of an action: `await ask(…)`. The dialog has to
 * be rendered by the component that asks.
 */
export function useQuestion(): [dialog: ReactNode, ask: Ask] {
  const [question, setQuestion] = useState<Question | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const answerRef = useRef<(answer: Answer) => void>(undefined);

  const ask = useCallback<Ask>(
    asked =>
      new Promise(resolve => {
        answerRef.current = resolve;
        setQuestion(asked);
        setIsOpen(true);
      }),
    [],
  );

  const dialog = question && (
    <QuestionDialog
      question={question}
      isOpen={isOpen}
      onAnswer={answer => {
        setIsOpen(false);
        answerRef.current?.(answer);
      }}
    />
  );
  return [dialog, ask];
}
