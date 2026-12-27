import { useRef, useState } from 'react';

import { fillByRules, partField } from './fillByRules';
import {
  newPart,
  type PartDraft,
  spreadRest,
  type TransactionDraft,
} from './transactionDraft';
import { type DraftErrors, useDraftErrors } from './useDraftErrors';
import { useRuleResult } from './useRuleResult';

export type TransactionForm = {
  draft: TransactionDraft;
  isChanged: boolean;
  /** Empty until someone tried to save. */
  errors: DraftErrors;
  /** For every key in a field. `commit` follows when the field is left. */
  change: (fields: Partial<TransactionDraft>) => void;
  changePart: (key: string, fields: Partial<PartDraft>) => void;
  /** For a value that is complete at once, such as one from a list. */
  pick: (fields: Partial<TransactionDraft>) => void;
  pickPart: (key: string, fields: Partial<PartDraft>) => void;
  /** Lets the rules fill in what is still empty. */
  commit: () => void;
  /** Turns the transaction into two parts. */
  split: () => void;
  addPart: () => void;
  /** The part that was just made, where the typing goes on. */
  newPartKey: string | null;
  /** The last part to go makes the transaction whole again. */
  removePart: (key: string) => void;
  spread: () => void;
  /** Whether it can be saved. Shows what is wrong when it cannot. */
  validate: () => boolean;
  /** The transaction once the rules are done with it. */
  settle: () => Promise<TransactionDraft>;
  /** Starts afresh, for the next one. */
  reset: (draft: TransactionDraft) => void;
  /** Counts how often it started afresh. */
  version: number;
};

type TransactionFormOptions = {
  /** For a new transaction. One that exists keeps what it has. */
  runsRules?: boolean;
};

export function useTransactionForm(
  initial: TransactionDraft,
  { runsRules = false }: TransactionFormOptions = {},
): TransactionForm {
  const [first, setFirst] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [showsErrors, setShowsErrors] = useState(false);
  const [version, setVersion] = useState(0);
  const [newPartKey, setNewPartKey] = useState<string | null>(null);
  // Rules finish later than the press that started them, and need what is there by then.
  const latest = useRef(initial);
  const typed = useRef(new Set<string>());
  const ruled = useRef(initial);
  const running = useRef<Promise<void>>(undefined);
  const errorsOf = useDraftErrors();
  const getRuleResult = useRuleResult();

  const update = (
    next: (current: TransactionDraft) => TransactionDraft,
    typedFields: readonly string[] = [],
  ) => {
    typedFields.forEach(field => typed.current.add(field));
    latest.current = next(latest.current);
    setDraft(latest.current);
  };
  const change = (fields: Partial<TransactionDraft>) =>
    update(current => ({ ...current, ...fields }), Object.keys(fields));
  const changePart = (key: string, fields: Partial<PartDraft>) =>
    update(
      current => ({
        ...current,
        parts: current.parts.map(part =>
          part.key === key ? { ...part, ...fields } : part,
        ),
      }),
      Object.keys(fields).map(field =>
        partField(key, field as keyof PartDraft),
      ),
    );

  const runRules = async (asked: TransactionDraft) => {
    const result = await getRuleResult(asked, typed.current);
    if (result === null || ruled.current !== asked) return;
    const isLatest = latest.current === asked;
    update(current => fillByRules(current, result, typed.current));
    if (isLatest) ruled.current = latest.current;
  };
  const commit = () => {
    if (!runsRules || latest.current === ruled.current) return;
    ruled.current = latest.current;
    running.current = runRules(latest.current);
  };

  return {
    draft,
    isChanged: draft !== first,
    errors: showsErrors ? errorsOf(draft) : {},
    change,
    changePart,
    pick: fields => {
      change(fields);
      commit();
    },
    pickPart: (key, fields) => {
      changePart(key, fields);
      commit();
    },
    commit,
    split: () => {
      const { categoryId, amount } = latest.current;
      const part = newPart({ categoryId, amount });
      change({ categoryId: null, parts: [part, newPart()] });
      setNewPartKey(part.key);
    },
    addPart: () => {
      const part = newPart();
      change({ parts: [...latest.current.parts, part] });
      setNewPartKey(part.key);
    },
    newPartKey,
    removePart: key => {
      const [last] = latest.current.parts;
      const parts = latest.current.parts.filter(part => part.key !== key);
      change(
        parts.length === 0
          ? { parts, categoryId: last?.categoryId ?? null }
          : { parts },
      );
    },
    spread: () => update(spreadRest, ['parts']),
    validate: () => {
      const isValid = Object.keys(errorsOf(latest.current)).length === 0;
      setShowsErrors(!isValid);
      return isValid;
    },
    settle: async () => {
      await running.current;
      return latest.current;
    },
    reset: next => {
      latest.current = next;
      ruled.current = next;
      typed.current = new Set();
      running.current = undefined;
      setFirst(next);
      setDraft(next);
      setShowsErrors(false);
      setVersion(count => count + 1);
    },
    version,
  };
}
