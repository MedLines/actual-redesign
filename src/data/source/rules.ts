import type { NewRule, Rule, RulePreview } from '../types';

export interface RuleSource {
  /** In the order they run: by stage, then from loose to exact. */
  getRules(): Promise<Rule[]>;
  getPayeeRules(payeeId: string): Promise<Rule[]>;
  createRule(rule: NewRule): Promise<string>;
  updateRule(rule: Rule): Promise<void>;
  /** Refused with `rule-in-use` for the rule of a schedule. */
  deleteRule(id: string): Promise<void>;

  // Not in @actual-app/api yet

  /** The transactions that meet the conditions of each rule, by its id. */
  getRuleMatches(): Promise<Map<string, string[]>>;
  /** What the rule would change in the transactions its conditions match. */
  previewRule(rule: NewRule): Promise<RulePreview[]>;
  /** Applies the rule's actions to these transactions. */
  applyRule(rule: NewRule, transactionIds: string[]): Promise<void>;
}
