// GIC ladder: equal rungs maturing one year apart, with a reinvestment simulation. Pure math, unit-tested in Node.
import { mean, parseDate, fmtDate, addMonths } from './fin.js';

/** Value at maturity of a GIC. compound: interest is reinvested each year. payout: simple interest paid out, returned as principal plus total interest. */
export function maturityValue(principal, ratePct, years, mode = 'compound') {
  const r = (Number(ratePct) || 0) / 100, P = Math.max(0, Number(principal) || 0), t = Math.max(0, Number(years) || 0);
  return mode === 'payout' ? P * (1 + r * t) : P * (1 + r) ** t;
}

/**
 * Ladder inputs (form units): total ($), rungs (1 to 5), r1..r5 (% per term), mode ('compound' or 'payout'),
 * start ('YYYY-MM-DD', optional), horizon (years to simulate).
 * Rung k matures k years after start. Reinvested maturities earn the 5-year rate (r5) until the horizon.
 */
export function buildLadder(inp) {
  const n = Math.min(5, Math.max(1, Math.round(Number(inp.rungs) || 5)));
  const rates = [inp.r1, inp.r2, inp.r3, inp.r4, inp.r5].map((x) => Math.max(0, Number(x) || 0));
  const P = Math.max(0, Number(inp.total) || 0) / n;
  const mode = inp.mode === 'payout' ? 'payout' : 'compound';
  const base = /^\d{4}-\d{2}-\d{2}$/.test(inp.start || '') ? parseDate(inp.start) : null;

  const rungs = [];
  for (let k = 1; k <= n; k++) {
    const value = maturityValue(P, rates[k - 1], k, mode);
    rungs.push({
      term: k,
      principal: P,
      rate: rates[k - 1],
      interest: value - P,
      value,
      maturity: base ? fmtDate(addMonths(base, 12 * k)) : `Year ${k}`,
    });
  }

  // Simulation: maturing money and any interest paid out are reinvested at the 5-year rate.
  // shortcut: each reinvestment compounds annually from its maturity date, with no term lock or reinvestment rate change.
  const H = Math.min(50, Math.max(n, Math.round(Number(inp.horizon) || n)));
  const re = rates[4] / 100;
  let pool = 0;
  const series = [];
  for (let t = 1; t <= H; t++) {
    pool *= 1 + re;
    for (const g of rungs) {
      if (mode === 'compound') { if (t === g.term) pool += g.value; }
      else {
        if (t <= g.term) pool += P * (g.rate / 100);
        if (t === g.term) pool += P;
      }
    }
    let held = 0; // rungs still running: principal, plus compounded interest in compound mode
    for (const g of rungs) if (t < g.term) held += mode === 'compound' ? P * (1 + g.rate / 100) ** t : P;
    series.push({ year: t, value: pool + held });
  }

  return {
    rungs,
    blended: mean(rates.slice(0, n)),
    totalInterest: rungs.reduce((s, g) => s + g.interest, 0),
    series,
    horizon: H,
    finalValue: series[series.length - 1].value,
  };
}
