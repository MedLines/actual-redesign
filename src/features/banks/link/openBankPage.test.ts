import { afterEach, describe, expect, it, vi } from 'vitest';

import { openBankPage } from './openBankPage';

describe('openBankPage', () => {
  const open = vi.spyOn(window, 'open').mockReturnValue(null);
  afterEach(() => open.mockClear());

  it.each(['https://bank.example/ok?a=1', 'http://localhost:5006/link'])(
    'opens %s',
    address => {
      openBankPage(address);
      expect(open).toHaveBeenCalledWith(address, '_blank', 'noreferrer');
    },
  );

  it.each([
    'javascript:alert(1)',
    'http://bank.example/',
    'http://localhost.bank.example/',
    'http://localhost@bank.example/',
    '/link',
  ])('refuses %s', address => {
    expect(() => openBankPage(address)).toThrow();
    expect(open).not.toHaveBeenCalled();
  });
});
