import { useCallback } from 'react';
import { useNavigate } from 'react-router';

/** Goes to an address, or stays when there is none. */
export function useOpenPath(): (path: string | undefined) => void {
  const navigate = useNavigate();
  return useCallback(
    path => {
      if (path !== undefined) void navigate(path);
    },
    [navigate],
  );
}
