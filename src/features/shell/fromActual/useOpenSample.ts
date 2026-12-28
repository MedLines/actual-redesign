import { useNavigate } from 'react-router';

import { useReturnToSample } from '@/data';
import { paths } from '@/navigation';

/** Does not ask which budget is open, so it also works when none would open. */
export function useOpenSample() {
  const navigate = useNavigate();
  const returnToSample = useReturnToSample();
  return async () => {
    try {
      await returnToSample?.();
    } catch {
      // The last changes were lost, and the banner says so.
      return;
    }
    // What was open belongs to the budget that is left.
    void navigate(paths.budget());
  };
}
