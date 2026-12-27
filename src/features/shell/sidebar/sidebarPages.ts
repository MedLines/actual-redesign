import type { IconName } from '@/design-system';
import { paths } from '@/navigation';

export const sidebarPageIds = [
  'budget',
  'reports',
  'schedules',
  'payees',
  'rules',
  'tags',
  'bank-sync',
] as const;

export type SidebarPageId = (typeof sidebarPageIds)[number];

/** As Actual saves it in `sidebar-menu-items`. */
export type SidebarPageChoice = { id: SidebarPageId; hidden: boolean };

export const pageLinks: Record<
  SidebarPageId | 'settings',
  { icon: IconName; href: string }
> = {
  budget: { icon: 'wallet', href: paths.budget() },
  reports: { icon: 'chart-columns', href: paths.reports() },
  schedules: { icon: 'calendar-clock', href: paths.schedules() },
  payees: { icon: 'store', href: paths.payees() },
  rules: { icon: 'branch', href: paths.rules() },
  tags: { icon: 'tag', href: paths.tags() },
  'bank-sync': { icon: 'bank', href: paths.banks() },
  settings: { icon: 'gear', href: paths.settings() },
};

/** The budget can always be reached from the sidebar. */
export function canHidePage(id: SidebarPageId): boolean {
  return id !== 'budget';
}

function readChoice(saved: unknown): SidebarPageChoice | null {
  if (typeof saved !== 'object' || saved === null || !('id' in saved)) {
    return null;
  }
  const id = sidebarPageIds.find(known => known === saved.id);
  if (!id) return null;
  const isHidden = 'hidden' in saved && saved.hidden === true;
  return { id, hidden: isHidden && canHidePage(id) };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** The pages in their saved order. A page that is new since then comes last. */
export function readSidebarPages(
  saved: string | undefined,
): SidebarPageChoice[] {
  const parsed = saved ? parseJson(saved) : null;
  const choices = new Map<SidebarPageId, SidebarPageChoice>();
  for (const entry of Array.isArray(parsed) ? parsed : []) {
    const choice = readChoice(entry);
    if (choice && !choices.has(choice.id)) choices.set(choice.id, choice);
  }
  for (const id of sidebarPageIds) {
    if (!choices.has(id)) choices.set(id, { id, hidden: false });
  }
  return [...choices.values()];
}
