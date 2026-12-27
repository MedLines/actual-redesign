import { defineConfig } from 'oxlint';

const TESTS_AND_STORIES = [
  '**/*.test.{ts,tsx}',
  '**/*.stories.tsx',
  'e2e/**',
  '.storybook/**',
];

/**
 * The gate. `design/*` are the rules of this project, in lint/, and `outtrue/*`
 * come from a package for design systems. There is no baseline: the count of
 * known problems is zero and stays zero.
 */
export default defineConfig({
  plugins: ['react', 'typescript', 'jsx-a11y', 'import'],
  // Only the rules listed here run.
  categories: { correctness: 'off' },
  jsPlugins: [
    { name: 'design', specifier: './lint/plugin.ts' },
    { name: 'outtrue', specifier: 'outtrue' },
  ],
  settings: {
    outtrue: {
      primitives: [
        'src/design-system/primitives',
        'src/design-system/composed',
      ],
    },
  },
  options: { reportUnusedDisableDirectives: 'error' },
  ignorePatterns: ['dist', 'storybook-static', 'public'],
  rules: {
    'design/icons-through-icon': 'error',
    'design/layout-only-css': 'error',
    'design/main-action-last': 'error',
    'design/no-raw-elements': 'error',
    'design/no-raw-values': 'error',
    'design/no-repainting': 'error',
    'design/no-untranslated-text': 'error',
    'design/one-way-imports': 'error',

    'outtrue/closed-variants': 'error',
    'outtrue/disable-needs-reason': 'error',
    'outtrue/icon-button-label': 'error',
    'outtrue/no-double-disabled': 'error',
    'outtrue/no-duplicate-primitives': 'error',
    'outtrue/no-hidden-focusable': 'error',
    'outtrue/no-paste-block': 'error',
    'outtrue/primitive-naming': 'error',
    'outtrue/smart-punctuation': 'error',

    'max-lines': [
      'error',
      { max: 250, skipBlankLines: true, skipComments: true },
    ],
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: [
              'react-aria-components',
              'react-aria-components/*',
              'react-aria',
              'react-stately',
              '@react-aria/*',
              '@react-stately/*',
              '@internationalized/*',
            ],
            message:
              "Use the part from '@/design-system'. React Aria is wrapped once, in design-system/primitives.",
          },
        ],
      },
    ],
    'no-restricted-globals': [
      'error',
      {
        name: 'localStorage',
        message: "Budget data and settings come from the hooks in '@/data'.",
      },
      {
        name: 'fetch',
        message: "Budget data comes from the hooks in '@/data'.",
      },
    ],
    'react/no-multi-comp': ['error', { ignoreStateless: false }],

    'constructor-super': 'error',
    'for-direction': 'error',
    'no-async-promise-executor': 'error',
    'no-console': ['error', { allow: ['warn', 'error'] }],
    'no-constant-condition': 'error',
    'no-debugger': 'error',
    'no-dupe-else-if': 'error',
    'no-dupe-keys': 'error',
    'no-duplicate-case': 'error',
    'no-empty': 'error',
    'no-fallthrough': 'error',
    'no-self-assign': 'error',
    'no-unreachable': 'error',
    'no-unsafe-finally': 'error',
    'no-unused-vars': [
      'error',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      },
    ],
    'no-var': 'error',
    'prefer-const': 'error',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'import/no-cycle': 'error',
    'import/no-duplicates': 'error',
    'import/no-default-export': 'error',

    'react/exhaustive-deps': 'error',
    'react/jsx-key': 'error',
    'react/jsx-no-target-blank': 'error',
    'react/no-array-index-key': 'error',
    'react/no-danger': 'error',
    'react/no-unknown-property': 'error',
    'react/rules-of-hooks': 'error',

    'typescript/ban-ts-comment': 'error',
    'typescript/consistent-type-imports': [
      'error',
      { fixStyle: 'inline-type-imports' },
    ],
    'typescript/no-explicit-any': 'error',
    'typescript/no-non-null-assertion': 'error',

    'jsx-a11y/alt-text': 'error',
    'jsx-a11y/anchor-is-valid': 'error',
    'jsx-a11y/aria-props': 'error',
    'jsx-a11y/aria-role': 'error',
    'jsx-a11y/click-events-have-key-events': 'error',
    'jsx-a11y/label-has-associated-control': 'error',
    'jsx-a11y/no-noninteractive-tabindex': [
      'error',
      { roles: ['separator', 'table', 'tabpanel'], tags: [] },
    ],
    'jsx-a11y/no-redundant-roles': 'error',
    'jsx-a11y/role-has-required-aria-props': 'error',
    'jsx-a11y/role-supports-aria-props': 'error',
  },
  overrides: [
    {
      files: ['src/design-system/{primitives,internal}/**'],
      rules: { 'no-restricted-imports': 'off' },
    },
    {
      files: ['src/data/**', 'src/app/**'],
      rules: { 'no-restricted-globals': 'off' },
    },
    {
      files: TESTS_AND_STORIES,
      rules: {
        'max-lines': 'off',
        'react/no-multi-comp': 'off',
        'import/no-default-export': 'off',
      },
    },
    {
      files: ['*.config.ts', 'lint/plugin.ts'],
      rules: { 'import/no-default-export': 'off' },
    },
  ],
});
