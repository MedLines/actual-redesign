import {
  CornerNoteCard,
  type CornerNoteProps,
} from '../internal/CornerNoteCard';
import { useHasToast } from '../primitives/Toast';

/** A few words that come once and leave by themselves. What someone just did goes in a `toast`, which comes first. */
export function CornerNote(props: CornerNoteProps) {
  // It starts afresh after a toast: nobody points at it any more.
  return useHasToast() ? null : <CornerNoteCard {...props} />;
}
