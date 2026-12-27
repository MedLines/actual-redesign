import type { TextEncoding } from '../types';

/** Banks that do not write UTF-8 mostly write Windows-1252. */
function decodeUnmarked(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/**
 * `auto` goes by the byte order mark, and takes UTF-8 when there is none. Not
 * in Actual: what is not UTF-8 is read as Windows-1252.
 */
export function decodeText(
  bytes: Uint8Array,
  encoding: TextEncoding = 'auto',
): string {
  if (encoding !== 'auto') return new TextDecoder(encoding).decode(bytes);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes);
  }
  return decodeUnmarked(bytes);
}

/** Decodes with the encoding that the first lines of the file name. */
export function decodeDeclaredText(bytes: Uint8Array): string {
  const start = new TextDecoder('windows-1252').decode(bytes.subarray(0, 1024));
  const declared =
    /<\?xml[^>]*encoding=["']([^"']+)["']/i.exec(start)?.[1] ??
    (/^\s*(?:OFXHEADER|DATA):/im.test(start) ? ofxEncoding(start) : undefined);
  if (!declared) return decodeText(bytes);
  try {
    return new TextDecoder(declared).decode(bytes);
  } catch {
    return decodeText(bytes);
  }
}

function ofxEncoding(header: string): string | undefined {
  const encoding = /^ENCODING:\s*(\S+)/im.exec(header)?.[1]?.toUpperCase();
  const charset = /^CHARSET:\s*(\S+)/im.exec(header)?.[1];
  if (encoding === 'UTF-8' || encoding === 'UNICODE') return 'utf-8';
  if (charset === '1252') return 'windows-1252';
  return charset?.startsWith('8859') || charset?.startsWith('ISO-8859')
    ? 'iso-8859-1'
    : undefined;
}
