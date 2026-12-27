import { join } from 'node:path';

import { RuleTester } from 'oxlint/plugins-dev';
import { describe, expect, it, test } from 'vitest';

import plugin from './plugin.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const root = process.cwd();
const tester = new RuleTester({
  cwd: root,
  languageOptions: { parserOptions: { lang: 'tsx' } },
});

type Example = { file: string; code: string };
type Examples = { good: Example[]; bad: (Example & { says: RegExp })[] };

const screen = 'src/features/budget/BudgetPage.tsx';
const primitive = 'src/design-system/primitives/Button.tsx';
const composed = 'src/design-system/composed/Toolbar.tsx';

const examples: Record<string, Examples> = {
  'main-action-last': {
    good: [
      {
        file: screen,
        code: 'const a = <Dialog actions={<><Button>Cancel</Button><Button variant="main">Save</Button></>} />;',
      },
      {
        file: screen,
        code: 'const a = <Dialog actions={<Button variant="main">Save</Button>} />;',
      },
    ],
    bad: [
      {
        file: screen,
        code: 'const a = <Dialog actions={<><Button variant="main">Next</Button>{step > 0 && <Button>Back</Button>}</>} />;',
        says: /main button is the last/,
      },
      {
        file: screen,
        code: 'const actions = <><Button variant={isNew ? "light" : \'main\'}>Save</Button><Button>Cancel</Button></>;',
        says: /main button is the last/,
      },
    ],
  },
  'one-way-imports': {
    good: [
      { file: screen, code: "import { useBudget } from '@/data';" },
      { file: screen, code: "import { Card } from '@/design-system';" },
      {
        file: screen,
        code: "import { PayeePicker } from '@/features/payees';",
      },
      { file: screen, code: "import { BudgetRow } from './BudgetRow.ts';" },
      { file: screen, code: "import { pagePath } from '@/navigation';" },
      {
        file: 'src/navigation/pagePath.ts',
        code: "import { useNavigate } from 'react-router'; import { monthOf } from '@/lib/months';",
      },
      {
        file: 'src/app/App.tsx',
        code: "import { createSampleSource } from '@/data/sample';",
      },
      { file: composed, code: "import { Card } from '../primitives/Card.ts';" },
    ],
    bad: [
      {
        file: 'src/lib/money.ts',
        code: "import { useBudget } from '@/data';",
        says: /src\/lib cannot import from src\/data/,
      },
      {
        file: primitive,
        code: "import { useBudget } from '@/data';",
        says: /src\/design-system cannot import from src\/data/,
      },
      {
        file: 'src/navigation/pagePath.ts',
        code: "import { useBudget } from '@/data';",
        says: /src\/navigation cannot import from src\/data/,
      },
      {
        file: 'src/navigation/DialogOutlet.tsx',
        code: "import { Dialog } from '@/design-system';",
        says: /src\/navigation cannot import from src\/design-system/,
      },
      {
        file: 'src/navigation/pagePath.ts',
        code: "import { format } from 'date-fns';",
        says: /only react and react-router/,
      },
      {
        file: primitive,
        code: "import { pagePath } from '@/navigation';",
        says: /src\/design-system cannot import from src\/navigation/,
      },
      {
        file: screen,
        code: "import { transactions } from '@/data/sample/transactions';",
        says: /Only src\/app chooses/,
      },
      {
        file: screen,
        code: "import type { Account } from '@/data/types';",
        says: /Import from '@\/data'/,
      },
      {
        file: screen,
        code: "import { Card } from '@/design-system/primitives/Card';",
        says: /Import parts from '@\/design-system'/,
      },
      {
        file: screen,
        code: "import { PayeePicker } from '../payees/PayeePicker.ts';",
        says: /'@\/features\/payees'/,
      },
      {
        file: primitive,
        code: "import { Toolbar } from '../composed/Toolbar.ts';",
        says: /A primitive cannot import a composed part/,
      },
      {
        file: composed,
        code: "import { Card } from '..';",
        says: /from its own file/,
      },
    ],
  },
  'layout-only-css': {
    good: [
      {
        file: screen,
        code: "import { css } from '@emotion/css'; const page = css({ display: 'grid', gap: theme.space[16], '&:last-child': { marginTop: 'auto' } });",
      },
      { file: primitive, code: 'const box = css({ color: theme.color.ink });' },
    ],
    bad: [
      {
        file: screen,
        code: 'const name = css({ color: theme.color.ink });',
        says: /`color` is how something looks/,
      },
      {
        file: screen,
        code: "const row = css({ display: 'flex', '&:hover': { background: theme.color.hover } });",
        says: /`background` is how something looks/,
      },
      {
        file: screen,
        code: 'const row = <div style={{ fontWeight: theme.weight.medium }} />;',
        says: /`fontWeight` is how something looks/,
      },
      {
        file: screen,
        code: 'const name = css`color: red;`;',
        says: /with an object/,
      },
      {
        file: screen,
        code: "import { keyframes } from '@emotion/css';",
        says: /only `css` and `cx`/,
      },
      {
        file: screen,
        code: "import './budget.css';",
        says: /no style sheet of its own/,
      },
    ],
  },
  'no-raw-values': {
    good: [
      {
        file: primitive,
        code: 'const box = css({ padding: `0 ${theme.space[16]}`, borderRadius: theme.corner.card, border: `1px solid ${theme.color.line}` });',
      },
      { file: primitive, code: "const box = css({ borderRadius: '50%' });" },
      {
        file: primitive,
        code: 'const ring = css({ boxShadow: `0 0 0 2px ${theme.color.focus}` });',
      },
      { file: primitive, code: "const box = css({ margin: '0 auto -1px' });" },
      {
        file: 'src/design-system/theme.ts',
        code: "const a = { color: '#fff' };",
      },
    ],
    bad: [
      {
        file: primitive,
        code: "const box = css({ color: '#101010' });",
        says: /raw colour/,
      },
      {
        file: primitive,
        code: "const box = css({ boxShadow: '0 1px 2px rgb(0 0 0 / 8%)' });",
        says: /raw colour/,
      },
      {
        file: primitive,
        code: "const box = css({ '&:hover': { padding: '0 13px' } });",
        says: /theme\.space/,
      },
      {
        file: screen,
        code: "const page = css({ gap: isWide ? '18px' : 0 });",
        says: /theme\.space/,
      },
      {
        file: primitive,
        code: 'const name = css({ fontSize: 14 });',
        says: /theme\.text/,
      },
      {
        file: primitive,
        code: 'const name = css({ fontWeight: 600 });',
        says: /theme\.weight/,
      },
      {
        file: primitive,
        code: "const box = css({ borderRadius: '7px' });",
        says: /theme\.corner/,
      },
      {
        file: primitive,
        code: 'const box = css({ boxShadow: `0 4px 12px ${theme.color.line}` });',
        says: /theme\.shadow/,
      },
      {
        file: primitive,
        code: "const box = css({ transition: 'opacity 200ms ease-out' });",
        says: /motion\.ts/,
      },
      {
        file: primitive,
        code: "const shared = { padding: '7px' };",
        says: /theme\.space/,
      },
      {
        file: primitive,
        code: "const box = css({ display: 'none !important' });",
        says: /!important/,
      },
      {
        file: composed,
        code: 'const line = <path stroke="#ccc" />;',
        says: /raw colour/,
      },
    ],
  },
  'no-raw-elements': {
    good: [
      { file: screen, code: 'const save = <Button>{label}</Button>;' },
      { file: primitive, code: 'const box = <button type="button" />;' },
      { file: screen, code: 'const page = <section><div /></section>;' },
    ],
    bad: [
      {
        file: screen,
        code: 'const save = <button type="button">{label}</button>;',
        says: /Use Button, IconButton/,
      },
      {
        file: composed,
        code: 'const rows = <table />;',
        says: /Use Table/,
      },
      {
        file: screen,
        code: 'const pick = <select />;',
        says: /Use Select or Autocomplete/,
      },
    ],
  },
  'icons-through-icon': {
    good: [
      { file: screen, code: 'const add = <Icon name="plus" />;' },
      { file: composed, code: 'const chart = <svg />;' },
    ],
    bad: [
      {
        file: screen,
        code: "import { Plus } from 'lucide-react';",
        says: /Icons come from Icon by name/,
      },
      {
        file: primitive,
        code: "import plus from './plus.svg';",
        says: /iconPaths\.ts/,
      },
      {
        file: screen,
        code: 'const add = <svg />;',
        says: /draws nothing itself/,
      },
    ],
  },
  'no-untranslated-text': {
    good: [
      { file: screen, code: "const save = <Button>{t('Save')}</Button>;" },
      { file: screen, code: 'const dot = <Text>· {count} %</Text>;' },
      {
        file: screen,
        code: "const add = <Icon name='plus' label={t('Add')} />;",
      },
      {
        file: 'src/features/budget/BudgetPage.test.tsx',
        code: 'const a = <p>Save it</p>;',
      },
    ],
    bad: [
      {
        file: screen,
        code: 'const save = <Button>Save</Button>;',
        says: /goes through t\(\)/,
      },
      {
        file: screen,
        code: 'const field = <TextField label="Payee name" />;',
        says: /goes through t\(\)/,
      },
      {
        file: screen,
        code: "const state = <Text>{isPaid ? 'Paid' : t('Due')}</Text>;",
        says: /goes through t\(\)/,
      },
      {
        file: screen,
        code: 'const total = <Text>{`${count} transactions`}</Text>;',
        says: /goes through t\(\)/,
      },
      {
        file: screen,
        code: "const columns = [{ id: 'payee', label: 'Payee' }];",
        says: /goes through t\(\)/,
      },
    ],
  },
  'no-repainting': {
    good: [
      {
        file: screen,
        code: "import { Card } from '@/design-system'; const card = <div className={page}><Card /></div>;",
      },
      {
        file: primitive,
        code: "import { Button } from 'react-aria-components'; const box = <Button className={buttonClass} />;",
      },
      { file: primitive, code: "type Props = { look?: 'fill' | 'quiet' };" },
    ],
    bad: [
      {
        file: screen,
        code: "import { Card } from '@/design-system'; const card = <Card className={blue} />;",
        says: /<Card> takes no `className`/,
      },
      {
        file: composed,
        code: "import { Card } from '../primitives/Card.ts'; const card = <Card style={{ width }} />;",
        says: /<Card> takes no `style`/,
      },
      {
        file: primitive,
        code: 'type ButtonProps = { className?: string };',
        says: /has no `className` prop/,
      },
    ],
  },
};

const at = ({ file, code }: Example) => ({ filename: join(root, file), code });

for (const [name, { good, bad }] of Object.entries(examples)) {
  const rule = plugin.rules[name];
  if (rule === undefined) throw new Error(`The plugin has no rule ${name}`);
  tester.run(name, rule, {
    valid: good.map(at),
    invalid: bad.map(example => ({
      ...at(example),
      errors: [{ message: example.says }],
    })),
  });
}

test('every rule has a good and a bad example', () => {
  expect(Object.keys(examples).toSorted()).toEqual(
    Object.keys(plugin.rules).toSorted(),
  );
});
