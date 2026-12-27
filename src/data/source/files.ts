import type {
  Backup,
  BudgetFile,
  ImportedBudget,
  ImportSourceType,
  NewBudgetFile,
} from '../types';

export interface FileSource {
  getBudgets(): Promise<BudgetFile[]>;
  loadBudget(budgetId: string): Promise<void>;
  /** Gets a file from the server and opens it. */
  downloadBudget(
    cloudFileId: string,
    options?: { password?: string },
  ): Promise<void>;
  /**
   * Opens the imported budget. Refused with `invalid-file` when the file is
   * something else.
   */
  importBudget(
    input: Uint8Array,
    options: { type: ImportSourceType; filename: string },
  ): Promise<ImportedBudget>;
  /** The open budget as a zip file. */
  exportBudget(): Promise<Uint8Array>;

  // Not in @actual-app/api yet

  /**
   * The open budget, or `null` when none is. Refused with `not-found` when the
   * budget that was open last cannot be read anymore.
   */
  getCurrentBudget(): Promise<BudgetFile | null>;
  /** `false` while there are changes that would be gone after a reload. */
  isSaved(): Promise<boolean>;
  /** Creates an empty budget and opens it. */
  createBudget(file: NewBudgetFile): Promise<string>;
  closeBudget(): Promise<void>;
  renameBudget(id: string, name: string): Promise<void>;
  duplicateBudget(id: string, name: string): Promise<string>;
  /** From this device, from the server, or both. */
  deleteBudget(
    file: Pick<BudgetFile, 'id' | 'cloudFileId'>,
    from: 'device' | 'server' | 'both',
  ): Promise<void>;
  getBackups(budgetId: string): Promise<Backup[]>;
  createBackup(): Promise<void>;
  /** Puts the open budget back to how it was. */
  loadBackup(backupId: string): Promise<void>;
}
