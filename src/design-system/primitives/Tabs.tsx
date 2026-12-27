import type { ReactNode } from 'react';
import {
  Tabs as AriaTabs,
  SelectionIndicator,
  Tab,
  TabList,
  TabPanel,
} from 'react-aria-components';

import { css } from '@emotion/css';

import {
  segmentClass,
  segmentedTrackClass,
  segmentLabelClass,
  segmentPillClass,
  type SegmentedSurface,
} from '../internal/segmentedStyles';
import { theme } from '../theme';

type TabsProps<Id extends string> = {
  /** What the tabs are parts of, for screen readers. */
  label: string;
  value: Id;
  tabs: readonly { id: Id; label: string }[];
  surface?: SegmentedSurface;
  onChange: (value: Id) => void;
  /** What the chosen tab shows. */
  children: ReactNode;
};

const tabsClass = css({
  display: 'grid',
  gap: theme.space[12],
  minWidth: 0,
  justifyItems: 'start',
});
const panelClass = css({ width: '100%', minWidth: 0, outline: 'none' });

/** Parts of one page or card, one at a time. It looks like `Segmented`, and also joins the tab with what it shows. */
export function Tabs<Id extends string>({
  label,
  value,
  tabs,
  surface = 'card',
  onChange,
  children,
}: TabsProps<Id>) {
  return (
    <AriaTabs
      className={tabsClass}
      selectedKey={value}
      onSelectionChange={key => onChange(key as Id)}
    >
      <TabList className={segmentedTrackClass(surface)} aria-label={label}>
        {tabs.map(tab => (
          <Tab key={tab.id} id={tab.id} className={segmentClass}>
            <SelectionIndicator className={segmentPillClass} />
            <span className={segmentLabelClass}>{tab.label}</span>
          </Tab>
        ))}
      </TabList>
      <TabPanel id={value} className={panelClass}>
        {children}
      </TabPanel>
    </AriaTabs>
  );
}
