import { type ComponentType, useEffect, useState } from 'react';

import { useDialog } from '@/navigation';

type DialogOnDemandProps = {
  /** The dialog's name in the address. */
  name: string;
  /** Fetches the dialog, which reads the address by itself. */
  load: () => Promise<ComponentType>;
};

/**
 * Fetches the code of a dialog when it first opens. It stays, so that it can
 * close smoothly. Without `lazy`, because React holds back what `Suspense`
 * reveals for a third of a second, also when the code is already here.
 */
export function DialogOnDemand({ name, load }: DialogOnDemandProps) {
  const { isOpen } = useDialog(name);
  const [Loaded, setLoaded] = useState<ComponentType | null>(null);
  const [error, setError] = useState<unknown>(null);
  const isNeeded = isOpen && Loaded === null;
  useEffect(() => {
    if (isNeeded) load().then(dialog => setLoaded(() => dialog), setError);
  }, [isNeeded, load]);
  // The crash page then offers to load the app again.
  if (error !== null) throw error;
  return Loaded && <Loaded />;
}
