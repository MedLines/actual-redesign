import { FileTrigger } from 'react-aria-components';

import { Button } from './Button';

type FileButtonProps = {
  children: string;
  /** The endings it takes, `['.csv', '.ofx']`. */
  accepts: readonly string[];
  variant?: 'light' | 'main';
  size?: 'regular' | 'small' | 'large';
  isDisabled?: boolean;
  onChoose: (file: File) => void;
};

/** A button that asks for a file from this device. To also take a dropped file, use `FileDrop`. */
export function FileButton({
  children,
  accepts,
  variant,
  size,
  isDisabled,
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
      <Button variant={variant} size={size} isDisabled={isDisabled}>
        {children}
      </Button>
    </FileTrigger>
  );
}
