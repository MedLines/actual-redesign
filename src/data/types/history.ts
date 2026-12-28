/**
 * `no-room` when changes would be gone after a reload, and `taken-back` when the
 * last ones could not be saved and are gone.
 */
export type SaveState = 'saved' | 'no-room' | 'taken-back';

export type UndoState = {
  canUndo: boolean;
  canRedo: boolean;
};
