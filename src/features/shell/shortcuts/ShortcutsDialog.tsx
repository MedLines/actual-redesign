import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { useShortcutList } from './useShortcutList';

import { useDevicePreferences, usePreferenceActions } from '@/data';
import { Dialog, Kbd, media, Switch, Text, theme } from '@/design-system';
import { useDialog } from '@/navigation';

const { space } = theme;

const columnsClass = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: space[40],
  [media.phone]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: space[20] },
});
const columnClass = css({
  display: 'grid',
  alignContent: 'start',
  gap: space[20],
});
const rowClass = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: space[12],
  minHeight: '36px',
});
const keysClass = css({ display: 'flex', gap: space[4], margin: 0 });
const listClass = css({ margin: 0 });

export function ShortcutsDialog() {
  const { t } = useTranslation();
  const { isOpen, close } = useDialog('shortcuts');
  const { data: preferences } = useDevicePreferences();
  const { setDevicePreferences } = usePreferenceActions();
  const columns = useShortcutList();
  return (
    <Dialog
      title={t('Keyboard shortcuts')}
      size="wide"
      isOpen={isOpen}
      onOpenChange={close}
    >
      <div className={columnsClass}>
        {columns.map(sections => (
          <div key={sections[0]?.title} className={columnClass}>
            {sections.map(({ title, shortcuts }) => (
              <section key={title}>
                <Text as="p" size="small" tone="soft">
                  {title}
                </Text>
                <dl className={listClass}>
                  {shortcuts.map(([action, keys]) => (
                    <div key={action} className={rowClass}>
                      <dt>{action}</dt>
                      <dd className={keysClass}>
                        {keys.split(' ').map(name => (
                          <Kbd key={name}>{name}</Kbd>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        ))}
      </div>
      <div className={rowClass}>
        {t('Single letter shortcuts')}
        <Switch
          label={t('Single letter shortcuts')}
          isSelected={preferences?.singleKeyShortcuts ?? true}
          onChange={isOn =>
            void setDevicePreferences({ singleKeyShortcuts: isOn })
          }
        />
      </div>
    </Dialog>
  );
}
