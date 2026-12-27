import type { AgeOfMoneyGranularity, ReportInterval } from '@/data';

export const intervalOfGranularity: Record<
  AgeOfMoneyGranularity,
  ReportInterval
> = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };
