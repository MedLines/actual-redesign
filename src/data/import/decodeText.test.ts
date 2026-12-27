import { describe, expect, it } from 'vitest';

import { decodeText } from './decodeText';

const text = 'Müller – 12 €';
/** `text` as Windows-1252, where each character is one byte. */
const windowsBytes = Uint8Array.from([
  0x4d, 0xfc, 0x6c, 0x6c, 0x65, 0x72, 0x20, 0x96, 0x20, 0x31, 0x32, 0x20, 0x80,
]);

describe('decodeText', () => {
  it('finds out whether a file is UTF-8 or Windows-1252', () => {
    expect(decodeText(new TextEncoder().encode(text))).toBe(text);
    expect(decodeText(windowsBytes)).toBe(text);
  });

  it('goes by the byte order mark', () => {
    const littleEndian = Uint8Array.from([0xff, 0xfe, 0xfc, 0x00]);
    const bigEndian = Uint8Array.from([0xfe, 0xff, 0x00, 0xfc]);
    expect(decodeText(littleEndian)).toBe('ü');
    expect(decodeText(bigEndian)).toBe('ü');
  });

  it('keeps to the encoding that was chosen', () => {
    expect(decodeText(windowsBytes, 'utf-8')).toContain('\uFFFD');
  });
});
