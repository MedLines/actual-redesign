import { useId, type ReactNode } from 'react';

import { labelClass } from '../internal/styles';

type FieldProps = {
  label: string;
  children: ReactNode;
};

/** A label above a control that has none of its own, such as `Segmented`. Text fields and dropdowns bring their label. */
export function Field({ label, children }: FieldProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId}>
      <span id={labelId} className={labelClass}>
        {label}
      </span>
      {children}
    </div>
  );
}
