import { FileTrigger } from 'react-aria-components';

import { Button } from './Button';

type FileButtonProps = {
  children: string;
  /** The endings it takes, `['.csv', '.ofx']`. */
  accepts: readonly string[];
  variant?: 'light' | 'main';
  size?: 'regular' | 'small' | 'large';
  onChoose: (file: File) => void;
};

/** A button that asks for a file from this device. To also take a dropped file, use `FileDrop`. */
export function FileButton({
  children,
  accepts,
  variant,
  size,
  onChoose,
}: FileButtonProps) {
  return (
    <FileTrigger
      acceptedFileTypes={accepts}
      onSelect={files => {
        const file = files?.[0];
        if (file) onChoose(file);
      }}
    >
      <Button variant={variant} size={size}>
        {children}
      </Button>
    </FileTrigger>
  );
}
