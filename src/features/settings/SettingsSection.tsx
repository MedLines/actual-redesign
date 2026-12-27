import type { ReactNode } from 'react';

import { Card, CardHeader } from '@/design-system';

type SettingsSectionProps = {
  /** What `paths.settings(id)` points at. */
  id: string;
  title: string;
  /** `SettingRow`s. */
  children: ReactNode;
};

export function SettingsSection({ id, title, children }: SettingsSectionProps) {
  return (
    <section id={id}>
      <Card inset="list">
        <CardHeader title={title} />
        {children}
      </Card>
    </section>
  );
}
