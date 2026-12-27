import { BudgetSourceError } from './BudgetSourceError';

export type ZipEntry = { name: string; bytes: Uint8Array<ArrayBuffer> };

const LOCAL_HEADER = 0x04034b50;
const DIRECTORY_HEADER = 0x02014b50;
const DIRECTORY_END = 0x06054b50;
const LOCAL_SIZE = 30;
const DIRECTORY_SIZE = 46;
const END_SIZE = 22;
const STORED = 0;
const DEFLATED = 8;
const UTF8_NAMES = 0x0800;
const VERSION_NEEDED = 20;
/** 1 January 1980, the first day a zip file knows. */
const FIRST_DAY = 0x0021;

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value;
});

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = (crcTable[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function invalidZip(): BudgetSourceError {
  return new BudgetSourceError('invalid-file', 'This is not a zip file');
}

/** Writes the fields that both kinds of header share, from `offset` on. */
function writeEntryFields(
  view: DataView,
  offset: number,
  { bytes }: ZipEntry,
  nameLength: number,
): void {
  view.setUint16(offset, VERSION_NEEDED, true);
  view.setUint16(offset + 2, UTF8_NAMES, true);
  view.setUint16(offset + 4, STORED, true);
  view.setUint16(offset + 8, FIRST_DAY, true);
  view.setUint32(offset + 10, crc32(bytes), true);
  view.setUint32(offset + 14, bytes.length, true);
  view.setUint32(offset + 18, bytes.length, true);
  view.setUint16(offset + 22, nameLength, true);
}

/** Makes a zip file whose entries are stored as they are. */
export function writeZip(entries: readonly ZipEntry[]): Uint8Array {
  const named = entries.map(entry => ({
    entry,
    name: new TextEncoder().encode(entry.name),
  }));
  const size = named.reduce(
    (total, { entry, name }) =>
      total +
      LOCAL_SIZE +
      DIRECTORY_SIZE +
      2 * name.length +
      entry.bytes.length,
    END_SIZE,
  );
  const zip = new Uint8Array(size);
  const view = new DataView(zip.buffer);
  const starts: number[] = [];
  let offset = 0;
  for (const { entry, name } of named) {
    starts.push(offset);
    view.setUint32(offset, LOCAL_HEADER, true);
    writeEntryFields(view, offset + 4, entry, name.length);
    zip.set(name, offset + LOCAL_SIZE);
    zip.set(entry.bytes, offset + LOCAL_SIZE + name.length);
    offset += LOCAL_SIZE + name.length + entry.bytes.length;
  }
  const directoryStart = offset;
  named.forEach(({ entry, name }, index) => {
    view.setUint32(offset, DIRECTORY_HEADER, true);
    view.setUint16(offset + 4, VERSION_NEEDED, true);
    writeEntryFields(view, offset + 6, entry, name.length);
    view.setUint32(offset + 42, starts[index] ?? 0, true);
    zip.set(name, offset + DIRECTORY_SIZE);
    offset += DIRECTORY_SIZE + name.length;
  });
  view.setUint32(offset, DIRECTORY_END, true);
  view.setUint16(offset + 8, entries.length, true);
  view.setUint16(offset + 10, entries.length, true);
  view.setUint32(offset + 12, offset - directoryStart, true);
  view.setUint32(offset + 16, directoryStart, true);
  return zip;
}

async function inflate(
  bytes: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new ReadableStream<BufferSource>({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  }).pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function findDirectoryEnd(view: DataView): number {
  for (let offset = view.byteLength - END_SIZE; offset >= 0; offset--) {
    if (view.getUint32(offset, true) === DIRECTORY_END) return offset;
  }
  throw invalidZip();
}

export async function readZip(input: Uint8Array): Promise<ZipEntry[]> {
  const zip = new Uint8Array(input);
  const view = new DataView(zip.buffer);
  const end = findDirectoryEnd(view);
  const count = view.getUint16(end + 10, true);
  const entries: ZipEntry[] = [];
  let offset = view.getUint32(end + 16, true);
  try {
    for (let index = 0; index < count; index++) {
      if (view.getUint32(offset, true) !== DIRECTORY_HEADER) throw invalidZip();
      const method = view.getUint16(offset + 10, true);
      const size = view.getUint32(offset + 20, true);
      const nameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const commentLength = view.getUint16(offset + 32, true);
      const local = view.getUint32(offset + 42, true);
      const nameStart = offset + DIRECTORY_SIZE;
      const start =
        local +
        LOCAL_SIZE +
        view.getUint16(local + 26, true) +
        view.getUint16(local + 28, true);
      const bytes = zip.slice(start, start + size);
      if (method !== STORED && method !== DEFLATED) throw invalidZip();
      entries.push({
        name: new TextDecoder().decode(
          zip.subarray(nameStart, nameStart + nameLength),
        ),
        bytes: method === STORED ? bytes : await inflate(bytes),
      });
      offset = nameStart + nameLength + extraLength + commentLength;
    }
  } catch {
    throw invalidZip();
  }
  return entries;
}
