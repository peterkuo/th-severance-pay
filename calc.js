'use strict';

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'TH',
  taxYear: 2026,
  effectiveFrom: '2023-01-01',
  reviewDue: '2026-12-31',
  authority: "กรมสรรพากร · 394",
  officialUrl: 'https://www.rd.go.th/2502.html'
});

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7, including at the year boundary.
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10) > LAW_META.reviewDue;
}

// Thailand Labour Protection Act B.E. 2541 (as amended B.E. 2562) Section 118: 6 statutory tiers.
const SEVERANCE_TIERS = Object.freeze([
  { id: 't1', tier: 1, minDays: 120, minYears: 0, maxYears: 1, payDays: 30, labelKey: 'tier1' },
  { id: 't2', tier: 2, minDays: 0, minYears: 1, maxYears: 3, payDays: 90, labelKey: 'tier2' },
  { id: 't3', tier: 3, minDays: 0, minYears: 3, maxYears: 6, payDays: 180, labelKey: 'tier3' },
  { id: 't4', tier: 4, minDays: 0, minYears: 6, maxYears: 10, payDays: 240, labelKey: 'tier4' },
  { id: 't5', tier: 5, minDays: 0, minYears: 10, maxYears: 20, payDays: 300, labelKey: 'tier5' },
  { id: 't6', tier: 6, minDays: 0, minYears: 20, maxYears: Infinity, payDays: 400, labelKey: 'tier6' }
]);

const TAX_RULES = Object.freeze({
  reform2024: { capDays: 400, capThb: 600000 }, // Ministerial Regulation No. 394 (2023 onward, active 2025-2026)
  legacy1998: { capDays: 300, capThb: 300000 }  // Prior Ministerial Regulation No. 126 baseline
});

function parseIsoDateUTC(iso) {
  if (typeof iso !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function addYearsInclusiveThresholdUTC(startDt, years) {
  // Completing N full years inclusive of start date ends on (start + N years - 1 day),
  // handling leap-day starts cleanly.
  const y = startDt.getUTCFullYear() + years;
  const m = startDt.getUTCMonth();
  const d = startDt.getUTCDate();
  const anniv = new Date(Date.UTC(y, m, d));
  // Clamp Feb 29 -> Feb 28 in non-leap years
  if (anniv.getUTCMonth() !== m) {
    anniv.setUTCMonth(m + 1, 0);
  }
  return new Date(anniv.getTime() - 86400000);
}

function computeCalendarTenure(startIso, endIso) {
  const startDt = parseIsoDateUTC(startIso);
  const endDt = parseIsoDateUTC(endIso);
  if (!startDt || !endDt || endDt.getTime() < startDt.getTime()) {
    return { valid: false, totalDays: 0, years: 0, months: 0, days: 0, tier: 0, payDays: 0, nextTier: SEVERANCE_TIERS[0], daysToNext: null };
  }
  const totalDays = Math.round((endDt.getTime() - startDt.getTime()) / 86400000) + 1;

  // Compute human-readable Y/M/D using inclusive end (+1 day)
  const endPlusOne = new Date(endDt.getTime() + 86400000);
  let years = endPlusOne.getUTCFullYear() - startDt.getUTCFullYear();
  let months = endPlusOne.getUTCMonth() - startDt.getUTCMonth();
  let days = endPlusOne.getUTCDate() - startDt.getUTCDate();
  if (days < 0) {
    const prevMonthLastDay = new Date(Date.UTC(endPlusOne.getUTCFullYear(), endPlusOne.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthLastDay;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  let matchedTier = 0;
  let payDays = 0;
  if (totalDays >= 120) {
    matchedTier = 1;
    payDays = 30;
    for (const t of SEVERANCE_TIERS) {
      if (t.minYears > 0) {
        const thresholdDt = addYearsInclusiveThresholdUTC(startDt, t.minYears);
        if (endDt.getTime() >= thresholdDt.getTime()) {
          matchedTier = t.tier;
          payDays = t.payDays;
        }
      }
    }
  }

  // Next tier milestone calculation
  let nextTier = null;
  let daysToNext = null;
  if (matchedTier === 0) {
    nextTier = SEVERANCE_TIERS[0];
    daysToNext = Math.max(0, 120 - totalDays);
  } else if (matchedTier < 6) {
    nextTier = SEVERANCE_TIERS[matchedTier]; // index == current tier number (1->idx1=t2)
    const thresholdDt = addYearsInclusiveThresholdUTC(startDt, nextTier.minYears);
    daysToNext = Math.max(0, Math.round((thresholdDt.getTime() - endDt.getTime()) / 86400000));
  }

  return {
    valid: true,
    totalDays,
    years,
    months,
    days,
    tier: matchedTier,
    payDays,
    nextTier,
    daysToNext
  };
}

function normalizeConfig(raw = {}) {
  const wageMode = raw.wageMode === 'daily' ? 'daily' : 'monthly';
  const defaultWage = wageMode === 'daily' ? 1500 : 45000;
  const maxWage = wageMode === 'daily' ? 100000 : 3000000;
  const minWage = wageMode === 'daily' ? 33.33 : 1000;
  const wageRaw = Number(raw.wage);
  const wage = Number.isFinite(wageRaw) ? Math.min(maxWage, Math.max(minWage, Math.round(wageRaw * 100) / 100)) : defaultWage;

  const inputMode = raw.inputMode === 'dates' ? 'dates' : 'tier';
  const selectedTierRaw = Number(raw.selectedTier);
  const selectedTier = Number.isInteger(selectedTierRaw) && selectedTierRaw >= 1 && selectedTierRaw <= 6 ? selectedTierRaw : 4;

  const startDate = raw.startDate === undefined ? '2020-01-01' : parseIsoDateUTC(raw.startDate) ? raw.startDate : '';
  const endDate = raw.endDate === undefined ? '2026-12-31' : parseIsoDateUTC(raw.endDate) ? raw.endDate : '';

  const taxRule = raw.taxRule === 'legacy1998' ? 'legacy1998' : 'reform2024';
  const terminationType = raw.terminationType === 'retirement' ? 'retirement' : 'involuntary';

  return {
    schemaVersion: 1,
    wageMode,
    // Keep the exact monthly basis while the daily field shows rounded satang.
    monthlyBasis: wageMode === 'daily' && Number.isFinite(raw.monthlyBasis)
      && Math.round(raw.monthlyBasis / 30 * 100) === Math.round(wage * 100)
      ? raw.monthlyBasis : null,
    wage,
    inputMode,
    selectedTier,
    startDate,
    endDate,
    taxRule,
    terminationType
  };
}

function evaluateSeverance(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const dailyWage = config.wageMode === 'monthly' ? config.wage / 30 : (config.monthlyBasis ? config.monthlyBasis / 30 : config.wage);
  const rule = TAX_RULES[config.taxRule];
  const exemptCapThb = Math.min(dailyWage * rule.capDays, rule.capThb);

  let activeTier = config.selectedTier;
  let payDays = SEVERANCE_TIERS[activeTier - 1].payDays;
  let tenure = null;

  if (config.inputMode === 'dates') {
    tenure = computeCalendarTenure(config.startDate, config.endDate);
    if (tenure.valid) {
      activeTier = tenure.tier;
      payDays = tenure.payDays;
    } else {
      activeTier = 0;
      payDays = 0;
    }
  }

  const grossSeverance = dailyWage * payDays;
  const exemptEligible = config.terminationType === 'involuntary' && payDays > 0;
  const taxExempt = exemptEligible ? Math.min(grossSeverance, exemptCapThb) : 0;
  const taxableExcess = Math.max(0, grossSeverance - taxExempt);

  // Compute all 6 tiers at current wage for the ladder visualization
  const ladder = SEVERANCE_TIERS.map(t => {
    const gross = dailyWage * t.payDays;
    const exempt = config.terminationType === 'involuntary' ? Math.min(gross, exemptCapThb) : 0;
    const taxable = Math.max(0, gross - exempt);
    return {
      ...t,
      gross,
      exempt,
      taxable,
      active: t.tier === activeTier
    };
  });

  let taxStatus = 'none';
  if (payDays > 0) {
    if (config.terminationType === 'retirement') taxStatus = 'noExemption';
    else if (taxableExcess > 0.5) taxStatus = 'partialTax';
    else taxStatus = 'taxFree';
  }

  return {
    config,
    dailyWage,
    activeTier,
    payDays,
    monthsEquiv: payDays / 30,
    grossSeverance,
    exemptCapThb,
    taxExempt,
    taxableExcess,
    taxStatus,
    tenure,
    ladder,
    rule
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META, needsLawReview,
    SEVERANCE_TIERS,
    TAX_RULES,
    computeCalendarTenure,
    normalizeConfig,
    evaluateSeverance
  };
}
