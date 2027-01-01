'use strict';

// Single-engine adapter backed directly by CalculatorKit (calc-kit.js) and
// CalculatorDescriptor (calc-descriptor.js). Zero duplicated statutory formulas.
(function (root) {
  const CK = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('th-severance-pay: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const DEFAULT_EVAL_DATE = '2026-06-01';
  const PARAMS = DESC.params.th2026;
  const TIER_PAY_DAYS = PARAMS.tierPayDays;

  // Annual review is a maintenance checkpoint, not a statutory sunset.
  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    timeZone: DESC.LAW_META.timeZone
  });

  function needsLawReview(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now).due;
  }

  // Thailand Labour Protection Act B.E. 2541 (as amended B.E. 2562) Section 118: 6 statutory tiers.
  const SEVERANCE_TIERS = Object.freeze([
    { id: 't1', tier: 1, minDays: 120, minYears: 0, maxYears: 1, payDays: Number(TIER_PAY_DAYS['1'].payDays), labelKey: 'tier1' },
    { id: 't2', tier: 2, minDays: 0, minYears: 1, maxYears: 3, payDays: Number(TIER_PAY_DAYS['2'].payDays), labelKey: 'tier2' },
    { id: 't3', tier: 3, minDays: 0, minYears: 3, maxYears: 6, payDays: Number(TIER_PAY_DAYS['3'].payDays), labelKey: 'tier3' },
    { id: 't4', tier: 4, minDays: 0, minYears: 6, maxYears: 10, payDays: Number(TIER_PAY_DAYS['4'].payDays), labelKey: 'tier4' },
    { id: 't5', tier: 5, minDays: 0, minYears: 10, maxYears: 20, payDays: Number(TIER_PAY_DAYS['5'].payDays), labelKey: 'tier5' },
    { id: 't6', tier: 6, minDays: 0, minYears: 20, maxYears: Infinity, payDays: Number(TIER_PAY_DAYS['6'].payDays), labelKey: 'tier6' }
  ]);

  const TAX_RULES = Object.freeze({
    reform2024: {
      capDays: Number(PARAMS.reformCapDays),
      capThb: Number(BigInt(PARAMS.reformCapSatang) / 100n)
    },
    legacy1998: {
      capDays: Number(PARAMS.legacyCapDays),
      capThb: Number(BigInt(PARAMS.legacyCapSatang) / 100n)
    }
  });

  const toBaht = minor => Number(minor) / 100;
  const toFixedStr = n => (Math.round(n * 100) / 100).toFixed(2);
  const toSatangBigInt = n => BigInt(Math.round(n * 100));

  function isValidIsoDate(iso) {
    return CK.parseStrictIsoDate(iso).status === 'ok';
  }

  function normalizeConfig(raw = {}) {
    const wageMode = raw.wageMode === 'daily' ? 'daily' : 'monthly';
    const defaultWage = wageMode === 'daily' ? 1500 : 45000;
    const maxWage = wageMode === 'daily' ? 100000 : 3000000;
    const minWage = wageMode === 'daily' ? 33.33 : 1000;
    const wageRaw = Number(raw.wage);
    const wage = Number.isFinite(wageRaw)
      ? Math.min(maxWage, Math.max(minWage, Math.round(wageRaw * 100) / 100))
      : defaultWage;

    const inputMode = raw.inputMode === 'dates' ? 'dates' : 'tier';
    const selectedTierRaw = Number(raw.selectedTier);
    const selectedTier = Number.isInteger(selectedTierRaw) && selectedTierRaw >= 1 && selectedTierRaw <= 6
      ? selectedTierRaw
      : 4;

    const startDate = raw.startDate === undefined ? '2020-01-01' : (isValidIsoDate(raw.startDate) ? raw.startDate.trim() : '');
    const endDate = raw.endDate === undefined ? '2026-12-31' : (isValidIsoDate(raw.endDate) ? raw.endDate.trim() : '');

    const taxRule = raw.taxRule === 'legacy1998' ? 'legacy1998' : 'reform2024';
    const terminationType = raw.terminationType === 'retirement' ? 'retirement' : 'involuntary';

    // Exact BigInt HALF_UP check fixes IEEE-754 float drift (e.g. 1142115.15 / 30 * 100 = 3807050.4999999995).
    let monthlyBasis = null;
    if (wageMode === 'daily' && Number.isFinite(raw.monthlyBasis) && raw.monthlyBasis > 0) {
      const basisSatang = toSatangBigInt(raw.monthlyBasis);
      const wageSatang = toSatangBigInt(wage);
      if (CK.divRoundBigInt(basisSatang, 30n, 'HALF_UP') === wageSatang) {
        monthlyBasis = Math.round(raw.monthlyBasis * 100) / 100;
      }
    }

    return {
      schemaVersion: 1,
      wageMode,
      monthlyBasis,
      wage,
      inputMode,
      selectedTier,
      startDate,
      endDate,
      taxRule,
      terminationType
    };
  }

  function toEngineInput(config, overrideTier = null) {
    return {
      wageMode: config.wageMode,
      wage: toFixedStr(config.wage),
      monthlyBasis: config.monthlyBasis !== null ? toFixedStr(config.monthlyBasis) : '0',
      inputMode: overrideTier !== null ? 'tier' : config.inputMode,
      selectedTier: String(overrideTier !== null ? overrideTier : config.selectedTier),
      startDate: config.startDate,
      endDate: config.endDate,
      taxRule: config.taxRule,
      terminationType: config.terminationType
    };
  }

  function computeCalendarTenure(startIso, endIso) {
    const res = engine.evaluate({
      wageMode: 'monthly',
      wage: '30000',
      monthlyBasis: '0',
      inputMode: 'dates',
      selectedTier: '1',
      startDate: typeof startIso === 'string' ? startIso.trim() : '',
      endDate: typeof endIso === 'string' ? endIso.trim() : '',
      taxRule: 'reform2024',
      terminationType: 'involuntary'
    }, { evaluationDate: DEFAULT_EVAL_DATE });

    if (!res.actionsAllowed || !res.snapshot) {
      return {
        valid: false,
        totalDays: 0,
        years: 0,
        months: 0,
        days: 0,
        tier: 0,
        payDays: 0,
        nextTier: SEVERANCE_TIERS[0],
        daysToNext: null
      };
    }

    const o = res.snapshot.outputs;
    const tier = Number(o.activeTier);
    const payDays = Number(o.payDays);
    return {
      valid: true,
      totalDays: Number(o.tenureTotalDays),
      years: Number(o.tenureYears),
      months: Number(o.tenureMonths),
      days: Number(o.tenureDays),
      tier,
      payDays,
      nextTier: tier < 6 ? SEVERANCE_TIERS[tier] : null,
      daysToNext: tier < 6 ? Number(o.daysToNextTier) : null
    };
  }

  function evaluateSeverance(rawConfig = {}) {
    const config = normalizeConfig(rawConfig);
    const rule = TAX_RULES[config.taxRule];

    // Evaluate active configuration on deterministic calculator-kit engine
    const activeRes = engine.evaluate(toEngineInput(config), { evaluationDate: DEFAULT_EVAL_DATE });

    let activeTier = 0;
    let payDays = 0;
    let dailyWage = config.wageMode === 'monthly'
      ? config.wage / 30
      : (config.monthlyBasis !== null ? config.monthlyBasis / 30 : config.wage);
    let grossSeverance = 0;
    let exemptCapThb = Math.min(dailyWage * rule.capDays, rule.capThb);
    let taxExempt = 0;
    let taxableExcess = 0;
    let taxStatus = 'none';
    let tenure = null;

    if (activeRes.actionsAllowed && activeRes.snapshot) {
      const o = activeRes.snapshot.outputs;
      activeTier = Number(o.activeTier);
      payDays = Number(o.payDays);
      dailyWage = toBaht(o.dailyWageSatang);
      grossSeverance = toBaht(o.grossSeveranceSatang);
      exemptCapThb = toBaht(o.exemptCapSatang);
      taxExempt = toBaht(o.taxExemptSatang);
      taxableExcess = toBaht(o.taxableExcessSatang);
      taxStatus = o.taxStatus;
      if (config.inputMode === 'dates') {
        tenure = {
          valid: true,
          totalDays: Number(o.tenureTotalDays),
          years: Number(o.tenureYears),
          months: Number(o.tenureMonths),
          days: Number(o.tenureDays),
          tier: activeTier,
          payDays,
          nextTier: activeTier < 6 ? SEVERANCE_TIERS[activeTier] : null,
          daysToNext: activeTier < 6 ? Number(o.daysToNextTier) : null
        };
      }
    } else if (config.inputMode === 'dates') {
      tenure = {
        valid: false,
        totalDays: 0,
        years: 0,
        months: 0,
        days: 0,
        tier: 0,
        payDays: 0,
        nextTier: SEVERANCE_TIERS[0],
        daysToNext: null
      };
    }

    // Build all 6 ladder tiers strictly via the same calculator-kit engine
    const ladder = SEVERANCE_TIERS.map(t => {
      const tr = engine.evaluate(toEngineInput(config, t.tier), { evaluationDate: DEFAULT_EVAL_DATE });
      const lo = tr.snapshot.outputs;
      return {
        ...t,
        gross: toBaht(lo.grossSeveranceSatang),
        exempt: toBaht(lo.taxExemptSatang),
        taxable: toBaht(lo.taxableExcessSatang),
        active: t.tier === activeTier
      };
    });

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

  const api = {
    LAW_META,
    needsLawReview,
    SEVERANCE_TIERS,
    TAX_RULES,
    ENGINE_VERSION: CK.ENGINE_VERSION,
    computeCalendarTenure,
    normalizeConfig,
    evaluateSeverance
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
