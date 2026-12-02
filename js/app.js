// UI wiring for the GIC ladder page.
import { $, money, pct, kpis, table, readForm, onInput, ready } from './ui.js';
import { lineChart } from './chart.js';
import { buildLadder } from './calc.js';

function render() {
  const f = readForm($('#inputs'));
  const L = buildLadder(f);
  const first = L.rungs[0];

  kpis($('#kpis'), [
    { label: 'Blended rate', value: pct(L.blended / 100), tone: 'main' },
    { label: 'Interest over the cycle', value: money(L.totalInterest) },
    { label: `Value after ${L.horizon} years`, value: money(L.finalValue), tone: 'good' },
    { label: 'First maturity', value: first.maturity },
  ]);

  $('#verdict').textContent = `Each of the ${L.rungs.length} rungs holds ${money(first.principal)}, and rung 1 matures on ${first.maturity}. `
    + `With maturities reinvested at ${pct(f.r5 / 100, 2)}, the total is ${money(L.finalValue)} after ${L.horizon} years.`;

  table($('#table'), ['Term', 'Matures', 'Amount', 'Rate', 'Interest', 'Value at maturity'],
    L.rungs.map((g) => [`${g.term} yr`, g.maturity, money(g.principal), pct(g.rate / 100, 2), money(g.interest), money(g.value)]),
    { num: [2, 3, 4, 5] });

  lineChart($('#chart'), {
    labels: L.series.map((p) => p.year),
    series: [{ name: 'Ladder value', data: L.series.map((p) => p.value) }],
    x: (v) => `Yr ${v}`,
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
