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
  for (const [wage, exactRoundedDaily] of [[1000, 33.33], [45500, 1516.67], [1142115.15, 38070.51]]) {
    const monthly = calc.evaluateSeverance({wage, selectedTier: 5});
    const daily = calc.normalizeConfig({...monthly.config, wageMode: 'daily', monthlyBasis: wage, wage: exactRoundedDaily});
    assert.equal(daily.monthlyBasis, wage);
    assert.equal(calc.evaluateSeverance(JSON.parse(JSON.stringify(daily))).grossSeverance, monthly.grossSeverance);
  }
});

test('single-engine adapter preserves exact conservation and delegates to calculator-kit', () => {
  const src = readFileSync(new URL('../calc.js', import.meta.url), 'utf8');
  assert.match(src, /createCalculatorEngine/);
  assert.doesNotMatch(src, /addYearsInclusiveThresholdUTC/);

  for (const wage of [1000, 30000, 45000, 45001, 90000, 3000000]) {
    for (const selectedTier of [1, 2, 3, 4, 5, 6]) {
      for (const taxRule of ['reform2024', 'legacy1998']) {
        for (const terminationType of ['involuntary', 'retirement']) {
          const r = calc.evaluateSeverance({ wage, selectedTier, taxRule, terminationType });
          assert.equal(Math.round((r.taxExempt + r.taxableExcess) * 100), Math.round(r.grossSeverance * 100));
          if (terminationType === 'retirement') assert.equal(r.taxExempt, 0);
        }
      }
    }
  }
  const rReform = calc.evaluateSeverance({ wage: 90000, selectedTier: 4, taxRule: 'reform2024' });
  const rLegacy = calc.evaluateSeverance({ wage: 90000, selectedTier: 4, taxRule: 'legacy1998' });
  const rRetire = calc.evaluateSeverance({ wage: 90000, selectedTier: 4, terminationType: 'retirement' });
  assert.equal(rReform.grossSeverance, rLegacy.grossSeverance);
  assert.equal(rReform.grossSeverance, rRetire.grossSeverance);
});

test('storage state.v1 survives upgrade -> edit -> rollback -> re-upgrade losslessly', () => {
  const legacySaved = {
    schemaVersion: 1,
    wageMode: 'monthly',
    wage: 45500,
    inputMode: 'dates',
    selectedTier: 4,
    startDate: '2024-02-29',
    endDate: '2025-02-27',
    taxRule: 'reform2024',
    terminationType: 'involuntary'
  };
  const upgraded = calc.normalizeConfig(JSON.parse(JSON.stringify(legacySaved)));
  assert.equal(upgraded.schemaVersion, 1);
  assert.equal(upgraded.wage, 45500);
  const edited = calc.normalizeConfig({ ...upgraded, taxRule: 'legacy1998', wageMode: 'daily', monthlyBasis: 1142115.15, wage: 38070.51 });
  const rolledBack = JSON.parse(JSON.stringify(edited));
  const reUpgraded = calc.normalizeConfig(rolledBack);
  assert.deepEqual(reUpgraded, edited);
  assert.equal(calc.evaluateSeverance(reUpgraded).grossSeverance, 3426345.45);
});
