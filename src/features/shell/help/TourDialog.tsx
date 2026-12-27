import { Tour } from './Tour';

import { useFormDialog } from '@/navigation';

/** The basics of the app, one at a time. */
export function TourDialog() {
  const { key, isOpen, close } = useFormDialog('tour');
  return <Tour key={key} isOpen={isOpen} onClose={close} />;
}
