import { configure } from '@testing-library/react';

// A page that loads on demand takes long on a busy computer or a small server.
configure({ asyncUtilTimeout: 20_000 });
