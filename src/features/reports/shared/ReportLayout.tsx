import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ExportButton } from './ExportButton';
import { PhoneTools } from './PhoneTools';
import { ReportMain } from './ReportMain';
import { ReportSettings } from './ReportSettings';
import { ReportTable } from './ReportTable';
import type { ReportTableData } from './reportTable';
import { TimeFrameButton } from './TimeFrameButton';

import type { FilterConditions, TimeFrame } from '@/data';
import {
  PageHeader,
  PageLayout,
  SettingRow,
  Text,
  useIsPhone,
} from '@/design-system';
import { AppliedFilters, FilterMenu } from '@/features/transactions';

/** Where a report stands: its name, and the page it was opened from. */
export type ReportFrame = {
  title: string;
  /** What the chart or the method is called, when the title says it in other words. */
  term?: string;
  backHref: string;
};

type ReportLayoutProps = {
  frame: ReportFrame;
  filters?: {
    value: Partial<FilterConditions>;
    onChange: (filters: FilterConditions) => void;
    /** What it can filter by. Everything unless set. */
    fields?: ComponentProps<typeof FilterMenu>['fields'];
  };
  period?: {
    value: TimeFrame | undefined;
    onChange: (timeFrame: TimeFrame) => void;
  };
  /** `SettingRow`s. */
  settings?: ReactNode;
  explanation: string;
  table?: ReportTableData;
  /** Another card between the chart and its figures. */
  more?: ReactNode;
  /** The number and the chart. */
  children: ReactNode;
};

/** The page of one report: what it shows, what sets it, and its figures. */
export function ReportLayout({
  frame,
  filters,
  period,
  settings,
  explanation,
  table,
  more,
  children,
}: ReportLayoutProps) {
  const { t } = useTranslation();
  const isPhone = useIsPhone();
  const conditions: FilterConditions = {
    conditions: filters?.value.conditions ?? [],
    conditionsOp: filters?.value.conditionsOp ?? 'and',
  };
  const filterMenu = filters && (
    <FilterMenu
      value={conditions}
      onChange={filters.onChange}
      fields={filters.fields}
    />
  );
  const hasFigures = table !== undefined && table.rows.length > 0;
  const hasSettings = settings !== undefined || (period && !isPhone);

  return (
    <PageLayout
      sidePlace="afterFirst"
      header={
        <PageHeader
          title={frame.title}
          beside={
            frame.term &&
            !isPhone && (
              <Text tone="soft" weight="medium">
                {frame.term}
              </Text>
            )
          }
          backHref={frame.backHref}
          actions={
            !isPhone && (
              <>
                {filterMenu}
                {table && <ExportButton title={frame.title} table={table} />}
              </>
            )
          }
        />
      }
      side={
        <ReportSettings explanation={explanation}>
          {hasSettings && (
            <>
              {period && !isPhone && (
                <SettingRow label={t('Period')}>
                  <TimeFrameButton {...period} surface="card" />
                </SettingRow>
              )}
              {settings}
            </>
          )}
        </ReportSettings>
      }
    >
      <ReportMain
        isStretched={!hasFigures}
        above={
          <>
            {isPhone && (
              <PhoneTools
                period={
                  period && <TimeFrameButton {...period} surface="page" />
                }
                filterMenu={filterMenu}
              />
            )}
            {filters && conditions.conditions.length > 0 && (
              <AppliedFilters
                value={conditions}
                onChange={filters.onChange}
                surface="page"
              />
            )}
          </>
        }
      >
        {children}
      </ReportMain>
      {more}
      {hasFigures && <ReportTable data={table} />}
    </PageLayout>
  );
}
