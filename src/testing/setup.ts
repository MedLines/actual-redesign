import { configure } from '@testing-library/react';

// A page that loads on demand can take more than a second on a busy computer.
configure({ asyncUtilTimeout: 10_000 });
