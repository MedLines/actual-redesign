import { useParams } from 'react-router';

import { OneAccount } from './OneAccount';

/** Another account is another page, so nothing of the last one stays on it. */
export function AccountPage() {
  const { accountId: id = 'all' } = useParams();
  return <OneAccount key={id} id={id} />;
}
