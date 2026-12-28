import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const calc = createRequire(import.meta.url)('../calc.js');
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('local day after the review deadline displays a non-blocking reminder', () => {
  const { LAW_META, needsLawReview } = calc;
  const end = Date.parse(LAW_META.reviewDue + 'T23:59:59.999+07:00');
  assert.equal(needsLawReview(new Date(end)), false);
  assert.equal(needsLawReview(new Date(end + 1)), true);
  assert.equal(LAW_META.region, 'TH');
  assert.match(page, /id="lawWarning" role="status" hidden/);
  assert.match(page, /<dialog[^>]*>[\s\S]*id="language"/);
});

test('incomplete or reversed tenure differs from 119 and 120 days', () => {
  for (const [endDate, days] of [['', null], ['2025-12-31', null], ['2026-04-29', 0], ['2026-04-30', 30]]) {
    const r = calc.evaluateSeverance({inputMode: 'dates', startDate: '2026-01-01', endDate});
    assert.equal(r.tenure.valid ? r.payDays : null, days);
  }
});

test('daily display retains exact monthly basis through JSON reload', () => {
  for (const wage of [1000, 45500]) {
    const monthly = calc.evaluateSeverance({wage, selectedTier: 4});
    const daily = calc.normalizeConfig({...monthly.config, wageMode: 'daily', monthlyBasis: wage, wage: wage / 30});
    assert.equal(calc.evaluateSeverance(JSON.parse(JSON.stringify(daily))).grossSeverance, monthly.grossSeverance);
  }
});
