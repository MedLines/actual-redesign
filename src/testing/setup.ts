import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// A page that loads on demand takes long on a busy computer or a small server.
configure({ asyncUtilTimeout: 20_000 });

// Every test starts in a new tab. Some run without a browser.
beforeEach(() => globalThis.sessionStorage?.clear());

// What is still on the page would go on drawing after the test is over.
afterEach(cleanup);
