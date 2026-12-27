import { css } from '@emotion/css';

const letterWidth = 7.6;

/** Leaves small text out where the size container around it is too narrow for this many letters. */
export const onlyWhereItFits = (letters: number, inset = 0) =>
  css({
    [`@container (max-width: ${Math.ceil(letters * letterWidth) + inset}px)`]: {
      display: 'none',
    },
  });

/** The other way round: a picture that takes the place of the words. */
export const onlyWhereWordsDoNotFit = (letters: number, inset = 0) =>
  css({
    display: 'none',
    [`@container (min-width: 20px) and (max-width: ${Math.ceil(letters * letterWidth) + inset}px)`]:
      { display: 'block' },
  });
