import type { ReactNode } from 'react';
import { MenuSection as AriaMenuSection, Header } from 'react-aria-components';

import { optionGroupLabelClass } from '../internal/styles';

type MenuSectionProps = {
  label: string;
  children: ReactNode;
};

/** Items of a `Menu` under a heading. */
export function MenuSection({ label, children }: MenuSectionProps) {
  return (
    <AriaMenuSection>
      <Header className={optionGroupLabelClass}>{label}</Header>
      {children}
    </AriaMenuSection>
  );
}
