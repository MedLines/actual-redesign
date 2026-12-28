import type { BudgetSource } from '../../BudgetSource';
import type { BudgetDocument } from '../../sample/document';
import type { Engine, Send } from '../engine';

/** One write on its way to the engine. */
export type Change = {
  /** Asks for a change. Each one is a step in the engine's own history. */
  send: Send;
  /** For what only reads, or has no step to undo. */
  engine: Engine;
  /** Sets the amounts as our own copy has them, however many there are. */
  fillAmounts: () => Promise<void>;
  /** Said before a preference gets its first value. */
  startsSetting: () => void;
  before: BudgetDocument;
  /** What our own copy made of the write. */
  after: BudgetDocument;
  /** What our own copy answered. */
  answer: Promise<unknown>;
};

/** A method of the source that changes the open budget. */
export type WriteName = {
  [Name in keyof BudgetSource]-?: BudgetSource[Name] extends (
    ...args: never[]
  ) => Promise<unknown>
    ? Name
    : never;
}[keyof BudgetSource];

type Method<Name extends WriteName> = Extract<
  BudgetSource[Name],
  (...args: never[]) => Promise<unknown>
>;

export type WriteArgs<Name extends WriteName> = Parameters<Method<Name>>;
export type WriteResult<Name extends WriteName> = Awaited<
  ReturnType<Method<Name>>
>;

export type Write<Name extends WriteName> = {
  /** Gives back what our own copy could not know, such as a new id. */
  run: (
    change: Change,
    ...args: WriteArgs<Name>
  ) => Promise<WriteResult<Name> | void>;
  /** Actual gives the ids or the content, so nothing shows before it answers. */
  waits?: boolean;
  /** Actual changes transactions of its own accord, so all are read again. */
  rereads?: boolean;
  /** Only looks at what changed, so several in a row can be saved as one. */
  goesTogether?: boolean;
  /** Actual has no step to undo for it. Earlier states get it as well. */
  hasNoStep?: boolean;
};

export type Writes = { [Name in WriteName]?: Write<Name> };
