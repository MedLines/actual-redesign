# Third-party notices

## Actual Budget

The files that work out money follow [Actual](https://github.com/actualbudget/actual), and some are ported from it: amounts, sums and currencies in `src/lib`, and budgets, rules, schedules, imports, bank sync, reports and transactions in `src/data`.

```text
Copyright James Long

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

```

## Lucide

The icon shapes in `src/design-system/internal/iconPaths.ts` come from [Lucide](https://lucide.dev), under the ISC licence.

```text
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

## Geist

The typeface is [Geist](https://github.com/vercel/geist-font), under the SIL Open Font License 1.1. It is installed as `@fontsource-variable/geist`, which includes the licence.

## Actual's own code, and HyperFormula

[`@actual-app/api`](https://github.com/actualbudget/actual/tree/master/packages/api) opens budgets that come from Actual. It is installed as a package under the MIT licence and is loaded only when someone opens such a budget.

Its browser build includes [HyperFormula](https://github.com/handsontable/hyperformula), under the GNU General Public License version 3. The code in this repository is MIT, which can be combined with it. A finished build that includes both has to follow the GPL, so keep its source available when you publish one.

Other packages are listed in `package.json` and keep their own licences.
