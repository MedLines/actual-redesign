import {
  CornerNoteCard,
  type CornerNoteProps,
} from '../internal/CornerNoteCard';
import { useHasToast } from '../primitives/Toast';

/** A few words that come once, in the corner, and stay until someone closes them. What someone just did goes in a `toast`, which comes first. */
export function CornerNote(props: CornerNoteProps) {
  return useHasToast() ? null : <CornerNoteCard {...props} />;
}
