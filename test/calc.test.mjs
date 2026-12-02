import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maturityValue, buildLadder } from '../js/calc.js';

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Default ladder: $10,000 in five $2,000 rungs at 3.15, 3.25, 3.35, 3.40 and 3.50 percent (compound).
// Interest per rung = 2000 x ((1 + r)^k - 1):
//   1 yr 3.15%: 2000 x 0.0315 = 63.0000
//   2 yr 3.25%: 2000 x (1.0325^2 - 1) = 2000 x 0.0660563 = 132.1125
//   3 yr 3.35%: 2000 x (1.0335^3 - 1) = 2000 x 0.1039044 = 207.8087
//   4 yr 3.40%: 2000 x (1.034^4 - 1) = 2000 x 0.1430946 = 286.1891
//   5 yr 3.50%: 2000 x (1.035^5 - 1) = 2000 x 0.1876863 = 375.3726
// Total = 1064.4829. Blended rate = (3.15 + 3.25 + 3.35 + 3.40 + 3.50) / 5 = 3.33.
const rungs5 = { r1: 3.15, r2: 3.25, r3: 3.35, r4: 3.4, r5: 3.5 };
const ladder = { total: 10000, rungs: 5, ...rungs5, mode: 'compound', start: '2026-12-01', horizon: 10 };

test('$10,000 at 4% compounded for 3 years is 11,248.64', () => {
  near(maturityValue(10000, 4, 3, 'compound'), 11248.64, 0.005);
});

test('$10,000 at 4% paid out for 3 years returns 11,200 (principal plus 1,200 interest)', () => {
  near(maturityValue(10000, 4, 3, 'payout'), 11200, 0.005);
});

test('default ladder: total interest 1,064.48 and blended rate 3.33%', () => {
  const r = buildLadder(ladder);
  near(r.totalInterest, 1064.48, 0.5);
  near(r.blended, 3.33, 0.005);
  near(r.rungs[0].value, 2063, 0.005); // 2000 x 1.0315
});

test('first rung matures one year after the start date', () => {
  const r = buildLadder(ladder);
  assert.equal(r.rungs[0].maturity, '2027-12-01');
  assert.equal(r.rungs[4].maturity, '2031-12-01');
});

test('one 4% rung for 1 year, reinvested at 4% to year 3: 11,248.64', () => {
  const r = buildLadder({ total: 10000, rungs: 1, r1: 4, r2: 4, r3: 4, r4: 4, r5: 4, mode: 'compound', horizon: 3 });
  assert.equal(r.series.length, 3);
  near(r.finalValue, 11248.64, 0.005);
});

test('payout one-year 4% rung: 400 interest, then 10,400 reinvested at 4% for 2 more years = 11,248.64', () => {
  const r = buildLadder({ total: 10000, rungs: 1, r1: 4, r2: 4, r3: 4, r4: 4, r5: 4, mode: 'payout', horizon: 3 });
  near(r.totalInterest, 400, 0.005); // 10000 x 4% x 1 year
  near(r.series[0].value, 10400, 0.005);
  near(r.finalValue, 11248.64, 0.005);
});

test('zero amount gives zero everywhere and no NaN', () => {
  const r = buildLadder({ ...ladder, total: 0 });
  assert.equal(r.totalInterest, 0);
  assert.equal(r.finalValue, 0);
  assert.ok(r.series.every((p) => Number.isFinite(p.value)));
});
