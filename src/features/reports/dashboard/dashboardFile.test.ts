import { describe, expect, it } from 'vitest';

import { readDashboard, writeDashboard } from './dashboardFile';

import { defaultCustomReport } from '@/data';
import { createMemoryStorage, createSampleBudgetSource } from '@/data/sample';

const place = { x: 0, y: 0, width: 4, height: 2 };
const fileOf = (...widgets: object[]) =>
  JSON.stringify({ version: 1, widgets });

describe('a dashboard as a file', () => {
  it('reads back what it wrote, with the saved reports in full', async () => {
    const source = createSampleBudgetSource({
      budget: 'home',
      storage: createMemoryStorage(),
    });
    const widgets = await source.getDashboardWidgets('my-cards');
    const reports = await source.getCustomReports();
    const { widgets: read, skipped } = readDashboard(
      writeDashboard(widgets, reports, '2026-12-26'),
      'other',
    );
    expect(skipped).toBe(0);
    expect(read.length).toBe(widgets.length);
    expect(
      read.flatMap(card =>
        card.kind === 'custom-report' ? [card.report.name] : [],
      ),
    ).toEqual(expect.arrayContaining(['Payees this year']));
  });

  it('writes six months as dates, which Actual can read', () => {
    const report = { ...defaultCustomReport, id: 'mine', name: 'Mine' };
    const card = {
      ...place,
      id: 'card',
      dashboard_page_id: 'main',
      type: 'custom-report' as const,
      meta: { id: 'mine' },
    };
    const text = writeDashboard([card], [report], '2026-12-26');
    expect(readDashboard(text, 'main').widgets[0]).toMatchObject({
      report: {
        isDateStatic: true,
        startDate: '2026-07-01',
        endDate: '2026-12-31',
      },
    });
  });

  it('remembers which report a card showed', () => {
    const { widgets } = readDashboard(
      fileOf({
        ...place,
        type: 'custom-report',
        meta: { id: 'payees', name: 'Payees' },
      }),
      'main',
    );
    expect(widgets[0]).toMatchObject({
      reportId: 'payees',
      report: { name: 'Payees' },
    });
  });

  it('understands the number cards of Actual, which keep their settings as text', () => {
    const content = { type: 'sum', fontSize: 20 };
    const { widgets } = readDashboard(
      fileOf({
        ...place,
        type: 'summary-card',
        meta: { content: JSON.stringify(content) },
      }),
      'main',
    );
    expect(widgets[0]).toMatchObject({ widget: { meta: { content } } });
  });

  it('leaves out cards of a kind that is not here', () => {
    const { widgets, skipped } = readDashboard(
      fileOf({ ...place, type: 'formula-card', meta: {} }),
      'main',
    );
    expect([widgets.length, skipped]).toEqual([0, 1]);
  });

  it.each([
    'not json',
    '{"version":2,"widgets":[]}',
    fileOf({ type: 'net-worth-card' }),
  ])('refuses what is not a dashboard: %s', text => {
    expect(() => readDashboard(text, 'main')).toThrow();
  });
});
