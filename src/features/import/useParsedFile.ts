import { useEffect, useState } from 'react';

import {
  type ImportFile,
  type ParsedFile,
  parseFile,
  type ParseFileOptions,
} from '@/data';

type Reading = {
  file: ImportFile;
  options: ParseFileOptions;
  parsed: ParsedFile | null;
  error: unknown;
};

/** Reads the file, again when an option changes. The last reading stays meanwhile. */
export function useParsedFile(file: ImportFile, options: ParseFileOptions) {
  const [reading, setReading] = useState<Reading | null>(null);
  useEffect(() => {
    let isLatest = true;
    const settle = (result: Pick<Reading, 'parsed' | 'error'>) => {
      if (isLatest) setReading({ file, options, ...result });
    };
    parseFile(file.bytes, file.name, options).then(
      parsed => settle({ parsed, error: null }),
      (error: unknown) => settle({ parsed: null, error }),
    );
    return () => {
      isLatest = false;
    };
  }, [file, options]);
  return { parsed: reading?.parsed ?? null, error: reading?.error ?? null };
}
