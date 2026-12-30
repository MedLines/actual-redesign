/**
 * Typed names for every value in `src/styles/tokens.css`. Screens and parts
 * take values from here, so a name that does not exist is a type error.
 */

const names = <Name extends string>(prefix: string, list: readonly Name[]) =>
  Object.fromEntries(
    list.map(name => [
      name,
      `var(--${prefix}-${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)})`,
    ]),
  ) as { readonly [Key in Name]: string };

export const theme = {
  font: 'var(--font)',
  text: names('text', ['display', 'title', 'body', 'small', 'field']),
  weight: { regular: 400, medium: 500 },
  color: names('color', [
    'page',
    'sidebar',
    'card',
    'band',
    'fill',
    'fillHover',
    'field',
    'picked',
    'tabBar',
    'track',
    'hover',
    'rowHover',
    'day',
    'ink',
    'inkMid',
    'inkSoft',
    'inkDim',
    'inkFaint',
    'onFill',
    'line',
    'lineDashed',
    'focus',
    'popover',
    'onPopover',
    'popoverLine',
    'popoverHover',
    'popoverDivider',
    'popoverQuiet',
    'action',
    'actionFill',
    'onAction',
    'accentFill',
    'onAccent',
    'negative',
    'positive',
    'cleared',
    'done',
    'due',
    'dueStrong',
    'favourite',
    'attention',
    'switchOff',
    'knob',
    'textMix',
    'pictureLight',
    'pictureDark',
    'pictureMidnight',
  ]),
  /** The colour of the nearest `data-hue`. Set one with the `hue` prop of a part. */
  hue: {
    base: 'var(--hue)',
    light: 'var(--hue-light)',
    wash: 'var(--hue-wash)',
    washStrong: 'var(--hue-wash-strong)',
    text: 'var(--hue-text)',
    textStrong: 'var(--hue-text-strong)',
    tick: 'var(--hue-tick)',
    barStart: 'var(--hue-bar-start)',
    columnStart: 'var(--hue-column-start)',
    pale: 'var(--hue-pale)',
    paleStart: 'var(--hue-pale-start)',
    block: 'var(--hue-block)',
    blockEnd: 'var(--hue-block-end)',
    part: 'var(--hue-part)',
    partEnd: 'var(--hue-part-end)',
  },
  /** Steps of 4, with 2 for a hairline gap. `gutter` is the space at the side of a page. */
  space: {
    2: '2px',
    4: '4px',
    8: '8px',
    12: '12px',
    16: '16px',
    20: '20px',
    24: '24px',
    28: '28px',
    32: '32px',
    40: '40px',
    48: '48px',
    64: '64px',
    gutter: 'var(--space-gutter)',
  },
  size: names('size', [
    'sideColumn',
    'control',
    'controlSmall',
    'controlLarge',
    'field',
    'roundField',
    'roundRow',
    'row',
    'tabBar',
  ]),
  corner: names('corner', [
    'tick',
    'bar',
    'check',
    'slice',
    'small',
    'day',
    'block',
    'nav',
    'row',
    'field',
    'notice',
    'list',
    'menu',
    'card',
    'tabBar',
    'dialog',
    'full',
  ]),
  shadow: names('shadow', [
    'card',
    'button',
    'action',
    'picked',
    'knob',
    'popover',
    'tabBar',
    'editing',
    'dialog',
    'near',
    'dragged',
  ]),
  veil: {
    regular: 'var(--veil)',
    sheet: 'var(--veil-sheet)',
    blur: 'var(--veil-blur)',
  },
  duration: names('duration', [
    'fast',
    'move',
    'grow',
    'sheet',
    'turn',
    'breath',
  ]),
  ease: names('ease', ['out', 'move', 'sheet', 'pop']),
} as const;

/** Widths where the layout changes. */
export const media = {
  phone: '@media (max-width: 759px)',
  wide: '@media (min-width: 760px)',
  /** Where the side column of a page has room beside the cards. */
  beside: '@media (min-width: 1131px)',
  /** A small tablet, where the sidebar shows icons only. */
  narrow: '@media (min-width: 760px) and (max-width: 899px)',
  /** Where a page keeps its columns but has no room for long buttons. */
  tight: '@media (min-width: 760px) and (max-width: 960px)',
  /** Where cards of any width fit beside each other. */
  roomy: '@media (min-width: 1331px)',
  /** A small laptop: less room around the cards, and a narrower sidebar. */
  compact: '@media (max-width: 1240px)',
  /** Under 1440, where the names of months are cut short. */
  medium: '@media (max-width: 1439px)',
  /** Some phones say that a finger can hover, and then what was touched stays lit. */
  hover: '@media (hover: hover) and (pointer: fine)',
  lessMotion: '@media (prefers-reduced-motion: reduce)',
} as const;

export const themeNames = ['light', 'dark', 'midnight'] as const;
export type ThemeName = (typeof themeNames)[number];

/** The data colours. `gray` is for what has no colour of its own. */
export const hues = [
  'leaf',
  'sky',
  'amber',
  'plum',
  'sea',
  'pink',
  'red',
  'gray',
] as const;
export type Hue = (typeof hues)[number];

export type Space = keyof typeof theme.space;
