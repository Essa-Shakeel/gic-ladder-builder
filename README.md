# GIC Ladder Builder

Build a 1-to-5 year GIC ladder and see maturities, blended rate and reinvestment.

**Live demo: [essa-shakeel.github.io/gic-ladder-builder/](https://essa-shakeel.github.io/gic-ladder-builder/)**

[![GIC Ladder Builder screenshot](assets/preview.png)](https://essa-shakeel.github.io/gic-ladder-builder/)

[![tests](https://github.com/Essa-Shakeel/gic-ladder-builder/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/gic-ladder-builder/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #47 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Investing.

## Features

- Splits an amount into 1 to 5 equal GIC rungs, one maturing each year
- Rates for each term, editable, with compounding or annual payout
- Maturity schedule with the value and interest for every rung
- Blended rate and total interest over one full ladder cycle
- Reinvestment simulation of maturing rungs at the 5-year rate

## How it works

Each rung holds `total / rungs` and earns `P (1 + r)^k` at maturity when compounded, or `P (1 + r k)` when interest is paid out. The blended rate is the average of the rung rates. Maturing money is reinvested at the 5-year rate, compounded yearly, to the horizon.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/gic-ladder-builder.git
cd gic-ladder-builder
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
