import { describe, expect, it } from 'vitest';

import {
  hasTag,
  renameTagInText,
  splitTextByTags,
  tagsInFilter,
  tagsInText,
} from './tagText';

describe('tags in notes', () => {
  it('ends a tag at a space or the next #', () => {
    expect(tagsInText('Taxi #work#trip-2026 back, #été! #work')).toEqual([
      'work',
      'trip-2026',
      'été!',
    ]);
    expect(tagsInText('Order ##12')).toEqual([]);
    expect(tagsInText(null)).toEqual([]);
  });

  it('matches whole tags only', () => {
    expect(hasTag('Lunch #work', 'work')).toBe(true);
    expect(hasTag('Lunch #workshop', 'work')).toBe(false);
    expect(hasTag('Lunch ##work', 'work')).toBe(false);
  });

  it('renames whole tags only', () => {
    expect(renameTagInText('#work #workshop ##work', 'work', 'job')).toBe(
      '#job #workshop ##work',
    );
  });

  it('reads tags in a filter with or without #', () => {
    expect(tagsInFilter('one #two##three')).toEqual(['one', 'two', 'three']);
  });

  it('cuts a note into text and tags', () => {
    expect(splitTextByTags('No ##1 #tax ok')).toEqual([
      { type: 'text', text: 'No #1 ' },
      { type: 'tag', text: 'tax' },
      { type: 'text', text: ' ok' },
    ]);
  });
});
