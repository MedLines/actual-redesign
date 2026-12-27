import type { Hue, IconName } from '@/design-system';

/** Categories have no picture of their own in Actual, so the group gives the colour. */
export const groupHues: readonly Hue[] = [
  'leaf',
  'sky',
  'amber',
  'plum',
  'pink',
  'sea',
];

const iconsByWord: readonly [RegExp, IconName][] = [
  [/grocer|supermarket/, 'basket'],
  [/eating|restaurant|dining|takeaway/, 'cutlery'],
  [/coffee|café|cafe/, 'cup'],
  [/lunch|snack/, 'sandwich'],
  [/\brent\b|mortgage|housing/, 'house'],
  [/electric|power|energy/, 'bolt'],
  [/water/, 'drop'],
  [/internet|wifi|broadband/, 'wifi'],
  [/fuel|petrol|gasoline/, 'fuel'],
  [/\bbus\b|transit|transport|train/, 'bus'],
  [/parking/, 'parking'],
  [/repair|maintenance/, 'wrench'],
  [/cloth/, 'shirt'],
  [/health|medical|doctor|dentist/, 'heart-pulse'],
  [/phone|mobile/, 'phone'],
  [/gift|present/, 'gift'],
  [/emergency|rainy/, 'umbrella'],
  [/\btrip\b|travel|holiday|vacation/, 'plane'],
  [/laptop|computer/, 'laptop'],
  [/sofa|furniture/, 'sofa'],
];

/** A drawing for a name that speaks for itself. Others show their first letter. */
export function iconForCategoryName(name: string): IconName | undefined {
  const lowerCaseName = name.toLowerCase();
  return iconsByWord.find(([word]) => word.test(lowerCaseName))?.[1];
}
