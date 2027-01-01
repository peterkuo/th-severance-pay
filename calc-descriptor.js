'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "th-severance-pay",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "LAW_META": {
    "region": "TH",
    "jurisdiction": "TH-DLPW-RD",
    "taxYear": 2026,
    "effectiveFrom": "2023-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "กรมสรรพากร · 394",
    "officialUrl": "https://www.rd.go.th/2502.html",
    "timeZone": "Asia/Bangkok",
    "sources": [
      "Labour Protection Act B.E. 2541 Sec. 118 (as amended by Act No. 7 B.E. 2562) — DLPW https://www.labour.go.th/",
      "Ministry of Labour Thailand — Termination & Retirement Severance Guidelines https://www.mol.go.th/",
      "Thai Revenue Department Ministerial Regulation No. 394 (B.E. 2567) — 400 days / 600,000 THB PIT exemption https://www.rd.go.th/2502.html"
    ],
    "exclusions": [
      "Payment in lieu of advance notice",
      "Unused annual leave payout",
      "Individual progressive PIT rate calculation (Section 48(5) varies per taxpayer)"
    ],
    "assumptions": [
      "Monthly wage converts to daily wage via ÷30 per Thai LPA Section 68; exact rational division rounded half-up to satang (2 decimals)",
      "Continuous employment tenure counts both start date and last working day inclusive; Feb 29 anniversary clamps to Feb 28 in non-leap years"
    ]
  },
  "ruleSets": [
    {
      "id": "th-lpa118-reg394-2023-2026",
      "from": "2023-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "th2026"
    }
  ],
  "format": {
    "currency": "THB",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "wageMode",
      "type": "enum",
      "options": [
        "monthly",
        "daily"
      ],
      "default": "monthly",
      "privacy": "public",
      "required": true
    },
    {
      "id": "wage",
      "type": "money",
      "min": "3333",
      "max": "300000000",
      "default": "45000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyBasis",
      "type": "money",
      "min": "0",
      "max": "300000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": false
    },
    {
      "id": "inputMode",
      "type": "enum",
      "options": [
        "tier",
        "dates"
      ],
      "default": "tier",
      "privacy": "public",
      "required": true
    },
    {
      "id": "selectedTier",
      "type": "integer",
      "min": "1",
      "max": "6",
      "default": "4",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "startDate",
      "type": "date",
      "default": "2020-01-01",
      "privacy": "private",
      "required": false
    },
    {
      "id": "endDate",
      "type": "date",
      "default": "2026-12-31",
      "privacy": "private",
      "required": false
    },
    {
      "id": "taxRule",
      "type": "enum",
      "options": [
        "reform2024",
        "legacy1998"
      ],
      "default": "reform2024",
      "privacy": "public",
      "required": true
    },
    {
      "id": "terminationType",
      "type": "enum",
      "options": [
        "involuntary",
        "retirement"
      ],
      "default": "involuntary",
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "th2026": {
      "minMonthlySatang": "100000",
      "maxMonthlySatang": "300000000",
      "minDailySatang": "3333",
      "maxDailySatang": "10000000",
      "reformCapDays": "400",
      "reformCapSatang": "60000000",
      "legacyCapDays": "300",
      "legacyCapSatang": "30000000",
      "tierPayDays": {
        "0": {
          "payDays": "0"
        },
        "1": {
          "payDays": "30"
        },
        "2": {
          "payDays": "90"
        },
        "3": {
          "payDays": "180"
        },
        "4": {
          "payDays": "240"
        },
        "5": {
          "payDays": "300"
        },
        "6": {
          "payDays": "400"
        }
      },
      "daysInMonth": {
        "1": {
          "days": "31"
        },
        "2": {
          "days": "28"
        },
        "3": {
          "days": "31"
        },
        "4": {
          "days": "30"
        },
        "5": {
          "days": "31"
        },
        "6": {
          "days": "30"
        },
        "7": {
          "days": "31"
        },
        "8": {
          "days": "31"
        },
        "9": {
          "days": "30"
        },
        "10": {
          "days": "31"
        },
        "11": {
          "days": "30"
        },
        "12": {
          "days": "31"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "isMonthly",
      "op": "logic.eq",
      "args": [
        "$in.wageMode",
        {
          "literal": "monthly"
        }
      ]
    },
    {
      "id": "isDatesMode",
      "op": "logic.eq",
      "args": [
        "$in.inputMode",
        {
          "literal": "dates"
        }
      ]
    },
    {
      "id": "isLegacyRule",
      "op": "logic.eq",
      "args": [
        "$in.taxRule",
        {
          "literal": "legacy1998"
        }
      ]
    },
    {
      "id": "isInvoluntary",
      "op": "logic.eq",
      "args": [
        "$in.terminationType",
        {
          "literal": "involuntary"
        }
      ]
    },
    {
      "id": "minWage",
      "op": "logic.if",
      "args": [
        "$n.isMonthly",
        "$p.minMonthlySatang",
        "$p.minDailySatang"
      ]
    },
    {
      "id": "maxWage",
      "op": "logic.if",
      "args": [
        "$n.isMonthly",
        "$p.maxMonthlySatang",
        "$p.maxDailySatang"
      ]
    },
    {
      "id": "checkedWage",
      "op": "round.clamp",
      "args": [
        "$in.wage"
      ],
      "hardMin": "$n.minWage",
      "hardMax": "$n.maxWage",
      "errorField": "wage"
    },
    {
      "id": "hasBasis",
      "op": "logic.gt",
      "args": [
        "$in.monthlyBasis",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "basisDailyCheck",
      "op": "math.divRound",
      "args": [
        "$in.monthlyBasis",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "basisMatchesWage",
      "op": "logic.eq",
      "args": [
        "$n.basisDailyCheck",
        "$n.checkedWage"
      ]
    },
    {
      "id": "basisValidDaily",
      "op": "logic.and",
      "args": [
        "$n.hasBasis",
        "$n.basisMatchesWage"
      ]
    },
    {
      "id": "useMonthlyBasis",
      "op": "logic.or",
      "args": [
        "$n.isMonthly",
        "$n.basisValidDaily"
      ]
    },
    {
      "id": "effectiveMonthlySatang",
      "op": "logic.if",
      "args": [
        "$n.isMonthly",
        "$n.checkedWage",
        "$in.monthlyBasis"
      ]
    },
    {
      "id": "roundedDailyFromMonthly",
      "op": "math.divRound",
      "args": [
        "$n.effectiveMonthlySatang",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dailyWageSatang",
      "op": "logic.if",
      "args": [
        "$n.useMonthlyBasis",
        "$n.roundedDailyFromMonthly",
        "$n.checkedWage"
      ]
    },
    {
      "id": "dateSpanRaw",
      "op": "date.days",
      "args": [
        "$in.startDate",
        "$in.endDate"
      ],
      "includeStart": true,
      "includeEnd": true,
      "errorField": "endDate"
    },
    {
      "id": "totalDaysRaw",
      "op": "math.add",
      "args": [
        "$n.dateSpanRaw.calendarDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "startParts",
      "op": "date.tenure",
      "args": [
        {
          "literal": "1900-01-01"
        },
        "$in.startDate"
      ],
      "errorField": "startDate"
    },
    {
      "id": "endParts",
      "op": "date.tenure",
      "args": [
        {
          "literal": "1900-01-01"
        },
        "$in.endDate"
      ],
      "errorField": "endDate"
    },
    {
      "id": "sY",
      "op": "math.add",
      "args": [
        {
          "int": "1900"
        },
        "$n.startParts.fullYears"
      ]
    },
    {
      "id": "sM",
      "op": "math.add",
      "args": [
        {
          "int": "1"
        },
        "$n.startParts.remMonths"
      ]
    },
    {
      "id": "sD",
      "op": "math.add",
      "args": [
        {
          "int": "1"
        },
        "$n.startParts.remDays"
      ]
    },
    {
      "id": "eY",
      "op": "math.add",
      "args": [
        {
          "int": "1900"
        },
        "$n.endParts.fullYears"
      ]
    },
    {
      "id": "eM",
      "op": "math.add",
      "args": [
        {
          "int": "1"
        },
        "$n.endParts.remMonths"
      ]
    },
    {
      "id": "eD",
      "op": "math.add",
      "args": [
        {
          "int": "1"
        },
        "$n.endParts.remDays"
      ]
    },
    {
      "id": "sIsFeb",
      "op": "logic.eq",
      "args": [
        "$n.sM",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "sIs29",
      "op": "logic.eq",
      "args": [
        "$n.sD",
        {
          "int": "29"
        }
      ]
    },
    {
      "id": "sIsFeb29",
      "op": "logic.and",
      "args": [
        "$n.sIsFeb",
        "$n.sIs29"
      ]
    },
    {
      "id": "end_mle2",
      "op": "logic.lte",
      "args": [
        "$n.eM",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "end_ym1",
      "op": "math.sub",
      "args": [
        "$n.eY",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "end_yadj",
      "op": "logic.if",
      "args": [
        "$n.end_mle2",
        "$n.end_ym1",
        "$n.eY"
      ]
    },
    {
      "id": "end_mgt2",
      "op": "logic.gt",
      "args": [
        "$n.eM",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "end_ms3",
      "op": "math.sub",
      "args": [
        "$n.eM",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "end_ma9",
      "op": "math.add",
      "args": [
        "$n.eM",
        {
          "int": "9"
        }
      ]
    },
    {
      "id": "end_madj",
      "op": "logic.if",
      "args": [
        "$n.end_mgt2",
        "$n.end_ms3",
        "$n.end_ma9"
      ]
    },
    {
      "id": "end_mp153",
      "op": "math.mul",
      "args": [
        "$n.end_madj",
        {
          "int": "153"
        }
      ]
    },
    {
      "id": "end_mpa2",
      "op": "math.add",
      "args": [
        "$n.end_mp153",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "end_mpd5",
      "op": "math.divRound",
      "args": [
        "$n.end_mpa2",
        {
          "int": "5"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "end_doyB",
      "op": "math.sub",
      "args": [
        "$n.end_mpd5",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "end_doy",
      "op": "math.add",
      "args": [
        "$n.end_doyB",
        "$n.eD"
      ]
    },
    {
      "id": "end_y365",
      "op": "math.mul",
      "args": [
        "$n.end_yadj",
        {
          "int": "365"
        }
      ]
    },
    {
      "id": "end_y4",
      "op": "math.divRound",
      "args": [
        "$n.end_yadj",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "end_y100",
      "op": "math.divRound",
      "args": [
        "$n.end_yadj",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "end_y400",
      "op": "math.divRound",
      "args": [
        "$n.end_yadj",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "end_sumA",
      "op": "math.add",
      "args": [
        "$n.end_y365",
        "$n.end_y4"
      ]
    },
    {
      "id": "end_sumB",
      "op": "math.sub",
      "args": [
        "$n.end_y400",
        "$n.end_y100"
      ]
    },
    {
      "id": "end_sumC",
      "op": "math.sub",
      "args": [
        "$n.end_doy",
        {
          "int": "719468"
        }
      ]
    },
    {
      "id": "end_sumAB",
      "op": "math.add",
      "args": [
        "$n.end_sumA",
        "$n.end_sumB"
      ]
    },
    {
      "id": "end_z",
      "op": "math.add",
      "args": [
        "$n.end_sumAB",
        "$n.end_sumC"
      ]
    },
    {
      "id": "eL_q4",
      "op": "math.divRound",
      "args": [
        "$n.eY",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "eL_4m",
      "op": "math.mul",
      "args": [
        "$n.eL_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "eL_div4",
      "op": "logic.eq",
      "args": [
        "$n.eL_4m",
        "$n.eY"
      ]
    },
    {
      "id": "eL_q100",
      "op": "math.divRound",
      "args": [
        "$n.eY",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "eL_100m",
      "op": "math.mul",
      "args": [
        "$n.eL_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "eL_nd100",
      "op": "logic.ne",
      "args": [
        "$n.eL_100m",
        "$n.eY"
      ]
    },
    {
      "id": "eL_q400",
      "op": "math.divRound",
      "args": [
        "$n.eY",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "eL_400m",
      "op": "math.mul",
      "args": [
        "$n.eL_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "eL_div400",
      "op": "logic.eq",
      "args": [
        "$n.eL_400m",
        "$n.eY"
      ]
    },
    {
      "id": "eL_cA",
      "op": "logic.and",
      "args": [
        "$n.eL_div4",
        "$n.eL_nd100"
      ]
    },
    {
      "id": "eL_leap",
      "op": "logic.or",
      "args": [
        "$n.eL_cA",
        "$n.eL_div400"
      ]
    },
    {
      "id": "eDimStd",
      "op": "lookup.exact",
      "args": [
        "$p.daysInMonth",
        "$n.eM"
      ],
      "field": "days"
    },
    {
      "id": "eIsFeb",
      "op": "logic.eq",
      "args": [
        "$n.eM",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "eIsFebLeap",
      "op": "logic.and",
      "args": [
        "$n.eIsFeb",
        "$n.eL_leap"
      ]
    },
    {
      "id": "eDim",
      "op": "logic.if",
      "args": [
        "$n.eIsFebLeap",
        {
          "int": "29"
        },
        "$n.eDimStd"
      ]
    },
    {
      "id": "eAtMonthEnd",
      "op": "logic.eq",
      "args": [
        "$n.eD",
        "$n.eDim"
      ]
    },
    {
      "id": "eIsDec",
      "op": "logic.eq",
      "args": [
        "$n.eM",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "eRollYear",
      "op": "logic.and",
      "args": [
        "$n.eAtMonthEnd",
        "$n.eIsDec"
      ]
    },
    {
      "id": "eYinc",
      "op": "math.add",
      "args": [
        "$n.eY",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "eP1Y",
      "op": "logic.if",
      "args": [
        "$n.eRollYear",
        "$n.eYinc",
        "$n.eY"
      ]
    },
    {
      "id": "eMinc",
      "op": "math.add",
      "args": [
        "$n.eM",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "eMnext",
      "op": "logic.if",
      "args": [
        "$n.eIsDec",
        {
          "int": "1"
        },
        "$n.eMinc"
      ]
    },
    {
      "id": "eP1M",
      "op": "logic.if",
      "args": [
        "$n.eAtMonthEnd",
        "$n.eMnext",
        "$n.eM"
      ]
    },
    {
      "id": "eDinc",
      "op": "math.add",
      "args": [
        "$n.eD",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "eP1D",
      "op": "logic.if",
      "args": [
        "$n.eAtMonthEnd",
        {
          "int": "1"
        },
        "$n.eDinc"
      ]
    },
    {
      "id": "rawDy",
      "op": "math.sub",
      "args": [
        "$n.eP1Y",
        "$n.sY"
      ]
    },
    {
      "id": "rawDm",
      "op": "math.sub",
      "args": [
        "$n.eP1M",
        "$n.sM"
      ]
    },
    {
      "id": "rawDd",
      "op": "math.sub",
      "args": [
        "$n.eP1D",
        "$n.sD"
      ]
    },
    {
      "id": "dNeg",
      "op": "logic.lt",
      "args": [
        "$n.rawDd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "eP1IsJan",
      "op": "logic.eq",
      "args": [
        "$n.eP1M",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "eP1Mdec",
      "op": "math.sub",
      "args": [
        "$n.eP1M",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "prevMonth",
      "op": "logic.if",
      "args": [
        "$n.eP1IsJan",
        {
          "int": "12"
        },
        "$n.eP1Mdec"
      ]
    },
    {
      "id": "eP1Ydec",
      "op": "math.sub",
      "args": [
        "$n.eP1Y",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "prevMonthYear",
      "op": "logic.if",
      "args": [
        "$n.eP1IsJan",
        "$n.eP1Ydec",
        "$n.eP1Y"
      ]
    },
    {
      "id": "pmL_q4",
      "op": "math.divRound",
      "args": [
        "$n.prevMonthYear",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "pmL_4m",
      "op": "math.mul",
      "args": [
        "$n.pmL_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "pmL_div4",
      "op": "logic.eq",
      "args": [
        "$n.pmL_4m",
        "$n.prevMonthYear"
      ]
    },
    {
      "id": "pmL_q100",
      "op": "math.divRound",
      "args": [
        "$n.prevMonthYear",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "pmL_100m",
      "op": "math.mul",
      "args": [
        "$n.pmL_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "pmL_nd100",
      "op": "logic.ne",
      "args": [
        "$n.pmL_100m",
        "$n.prevMonthYear"
      ]
    },
    {
      "id": "pmL_q400",
      "op": "math.divRound",
      "args": [
        "$n.prevMonthYear",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "pmL_400m",
      "op": "math.mul",
      "args": [
        "$n.pmL_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "pmL_div400",
      "op": "logic.eq",
      "args": [
        "$n.pmL_400m",
        "$n.prevMonthYear"
      ]
    },
    {
      "id": "pmL_cA",
      "op": "logic.and",
      "args": [
        "$n.pmL_div4",
        "$n.pmL_nd100"
      ]
    },
    {
      "id": "pmL_leap",
      "op": "logic.or",
      "args": [
        "$n.pmL_cA",
        "$n.pmL_div400"
      ]
    },
    {
      "id": "pmDimStd",
      "op": "lookup.exact",
      "args": [
        "$p.daysInMonth",
        "$n.prevMonth"
      ],
      "field": "days"
    },
    {
      "id": "pmIsFeb",
      "op": "logic.eq",
      "args": [
        "$n.prevMonth",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "pmIsFebLeap",
      "op": "logic.and",
      "args": [
        "$n.pmIsFeb",
        "$n.pmL_leap"
      ]
    },
    {
      "id": "prevMonthDays",
      "op": "logic.if",
      "args": [
        "$n.pmIsFebLeap",
        {
          "int": "29"
        },
        "$n.pmDimStd"
      ]
    },
    {
      "id": "dBorrowed",
      "op": "math.add",
      "args": [
        "$n.rawDd",
        "$n.prevMonthDays"
      ]
    },
    {
      "id": "tenureDaysRaw",
      "op": "logic.if",
      "args": [
        "$n.dNeg",
        "$n.dBorrowed",
        "$n.rawDd"
      ]
    },
    {
      "id": "mDec",
      "op": "math.sub",
      "args": [
        "$n.rawDm",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "mAdjBorrow",
      "op": "logic.if",
      "args": [
        "$n.dNeg",
        "$n.mDec",
        "$n.rawDm"
      ]
    },
    {
      "id": "mNeg",
      "op": "logic.lt",
      "args": [
        "$n.mAdjBorrow",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "mBorrowed",
      "op": "math.add",
      "args": [
        "$n.mAdjBorrow",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "tenureMonthsRaw",
      "op": "logic.if",
      "args": [
        "$n.mNeg",
        "$n.mBorrowed",
        "$n.mAdjBorrow"
      ]
    },
    {
      "id": "yDec",
      "op": "math.sub",
      "args": [
        "$n.rawDy",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "tenureYearsRaw",
      "op": "logic.if",
      "args": [
        "$n.mNeg",
        "$n.yDec",
        "$n.rawDy"
      ]
    },
    {
      "id": "sMLe2",
      "op": "logic.lte",
      "args": [
        "$n.sM",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "sMGt2",
      "op": "logic.gt",
      "args": [
        "$n.sM",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "sMs3",
      "op": "math.sub",
      "args": [
        "$n.sM",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "sMa9",
      "op": "math.add",
      "args": [
        "$n.sM",
        {
          "int": "9"
        }
      ]
    },
    {
      "id": "sMAdj",
      "op": "logic.if",
      "args": [
        "$n.sMGt2",
        "$n.sMs3",
        "$n.sMa9"
      ]
    },
    {
      "id": "sMp153",
      "op": "math.mul",
      "args": [
        "$n.sMAdj",
        {
          "int": "153"
        }
      ]
    },
    {
      "id": "sMpa2",
      "op": "math.add",
      "args": [
        "$n.sMp153",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "sMpDiv5",
      "op": "math.divRound",
      "args": [
        "$n.sMpa2",
        {
          "int": "5"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "sDoyBase",
      "op": "math.sub",
      "args": [
        "$n.sMpDiv5",
        {
          "int": "719469"
        }
      ]
    },
    {
      "id": "t1_y",
      "op": "math.add",
      "args": [
        "$n.sY",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t1L_q4",
      "op": "math.divRound",
      "args": [
        "$n.t1_y",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t1L_4m",
      "op": "math.mul",
      "args": [
        "$n.t1L_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "t1L_div4",
      "op": "logic.eq",
      "args": [
        "$n.t1L_4m",
        "$n.t1_y"
      ]
    },
    {
      "id": "t1L_q100",
      "op": "math.divRound",
      "args": [
        "$n.t1_y",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t1L_100m",
      "op": "math.mul",
      "args": [
        "$n.t1L_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "t1L_nd100",
      "op": "logic.ne",
      "args": [
        "$n.t1L_100m",
        "$n.t1_y"
      ]
    },
    {
      "id": "t1L_q400",
      "op": "math.divRound",
      "args": [
        "$n.t1_y",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t1L_400m",
      "op": "math.mul",
      "args": [
        "$n.t1L_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "t1L_div400",
      "op": "logic.eq",
      "args": [
        "$n.t1L_400m",
        "$n.t1_y"
      ]
    },
    {
      "id": "t1L_cA",
      "op": "logic.and",
      "args": [
        "$n.t1L_div4",
        "$n.t1L_nd100"
      ]
    },
    {
      "id": "t1L_leap",
      "op": "logic.or",
      "args": [
        "$n.t1L_cA",
        "$n.t1L_div400"
      ]
    },
    {
      "id": "t1_nl",
      "op": "logic.not",
      "args": [
        "$n.t1L_leap"
      ]
    },
    {
      "id": "t1_c28",
      "op": "logic.and",
      "args": [
        "$n.sIsFeb29",
        "$n.t1_nl"
      ]
    },
    {
      "id": "t1_dm1",
      "op": "math.sub",
      "args": [
        "$n.sD",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t1_d",
      "op": "logic.if",
      "args": [
        "$n.t1_c28",
        {
          "int": "27"
        },
        "$n.t1_dm1"
      ]
    },
    {
      "id": "t1_ym1",
      "op": "math.sub",
      "args": [
        "$n.t1_y",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t1_yadj",
      "op": "logic.if",
      "args": [
        "$n.sMLe2",
        "$n.t1_ym1",
        "$n.t1_y"
      ]
    },
    {
      "id": "t1_y365",
      "op": "math.mul",
      "args": [
        "$n.t1_yadj",
        {
          "int": "365"
        }
      ]
    },
    {
      "id": "t1_y4",
      "op": "math.divRound",
      "args": [
        "$n.t1_yadj",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t1_y100",
      "op": "math.divRound",
      "args": [
        "$n.t1_yadj",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t1_y400",
      "op": "math.divRound",
      "args": [
        "$n.t1_yadj",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t1_sumA",
      "op": "math.add",
      "args": [
        "$n.t1_y365",
        "$n.t1_y4"
      ]
    },
    {
      "id": "t1_sumB",
      "op": "math.sub",
      "args": [
        "$n.t1_y400",
        "$n.t1_y100"
      ]
    },
    {
      "id": "t1_sumAB",
      "op": "math.add",
      "args": [
        "$n.t1_sumA",
        "$n.t1_sumB"
      ]
    },
    {
      "id": "t1_bd",
      "op": "math.add",
      "args": [
        "$n.t1_sumAB",
        "$n.sDoyBase"
      ]
    },
    {
      "id": "t1_thr",
      "op": "math.add",
      "args": [
        "$n.t1_bd",
        "$n.t1_d"
      ]
    },
    {
      "id": "t3_y",
      "op": "math.add",
      "args": [
        "$n.sY",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "t3L_q4",
      "op": "math.divRound",
      "args": [
        "$n.t3_y",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t3L_4m",
      "op": "math.mul",
      "args": [
        "$n.t3L_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "t3L_div4",
      "op": "logic.eq",
      "args": [
        "$n.t3L_4m",
        "$n.t3_y"
      ]
    },
    {
      "id": "t3L_q100",
      "op": "math.divRound",
      "args": [
        "$n.t3_y",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t3L_100m",
      "op": "math.mul",
      "args": [
        "$n.t3L_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "t3L_nd100",
      "op": "logic.ne",
      "args": [
        "$n.t3L_100m",
        "$n.t3_y"
      ]
    },
    {
      "id": "t3L_q400",
      "op": "math.divRound",
      "args": [
        "$n.t3_y",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t3L_400m",
      "op": "math.mul",
      "args": [
        "$n.t3L_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "t3L_div400",
      "op": "logic.eq",
      "args": [
        "$n.t3L_400m",
        "$n.t3_y"
      ]
    },
    {
      "id": "t3L_cA",
      "op": "logic.and",
      "args": [
        "$n.t3L_div4",
        "$n.t3L_nd100"
      ]
    },
    {
      "id": "t3L_leap",
      "op": "logic.or",
      "args": [
        "$n.t3L_cA",
        "$n.t3L_div400"
      ]
    },
    {
      "id": "t3_nl",
      "op": "logic.not",
      "args": [
        "$n.t3L_leap"
      ]
    },
    {
      "id": "t3_c28",
      "op": "logic.and",
      "args": [
        "$n.sIsFeb29",
        "$n.t3_nl"
      ]
    },
    {
      "id": "t3_dm1",
      "op": "math.sub",
      "args": [
        "$n.sD",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t3_d",
      "op": "logic.if",
      "args": [
        "$n.t3_c28",
        {
          "int": "27"
        },
        "$n.t3_dm1"
      ]
    },
    {
      "id": "t3_ym1",
      "op": "math.sub",
      "args": [
        "$n.t3_y",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t3_yadj",
      "op": "logic.if",
      "args": [
        "$n.sMLe2",
        "$n.t3_ym1",
        "$n.t3_y"
      ]
    },
    {
      "id": "t3_y365",
      "op": "math.mul",
      "args": [
        "$n.t3_yadj",
        {
          "int": "365"
        }
      ]
    },
    {
      "id": "t3_y4",
      "op": "math.divRound",
      "args": [
        "$n.t3_yadj",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t3_y100",
      "op": "math.divRound",
      "args": [
        "$n.t3_yadj",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t3_y400",
      "op": "math.divRound",
      "args": [
        "$n.t3_yadj",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t3_sumA",
      "op": "math.add",
      "args": [
        "$n.t3_y365",
        "$n.t3_y4"
      ]
    },
    {
      "id": "t3_sumB",
      "op": "math.sub",
      "args": [
        "$n.t3_y400",
        "$n.t3_y100"
      ]
    },
    {
      "id": "t3_sumAB",
      "op": "math.add",
      "args": [
        "$n.t3_sumA",
        "$n.t3_sumB"
      ]
    },
    {
      "id": "t3_bd",
      "op": "math.add",
      "args": [
        "$n.t3_sumAB",
        "$n.sDoyBase"
      ]
    },
    {
      "id": "t3_thr",
      "op": "math.add",
      "args": [
        "$n.t3_bd",
        "$n.t3_d"
      ]
    },
    {
      "id": "t6_y",
      "op": "math.add",
      "args": [
        "$n.sY",
        {
          "int": "6"
        }
      ]
    },
    {
      "id": "t6L_q4",
      "op": "math.divRound",
      "args": [
        "$n.t6_y",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t6L_4m",
      "op": "math.mul",
      "args": [
        "$n.t6L_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "t6L_div4",
      "op": "logic.eq",
      "args": [
        "$n.t6L_4m",
        "$n.t6_y"
      ]
    },
    {
      "id": "t6L_q100",
      "op": "math.divRound",
      "args": [
        "$n.t6_y",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t6L_100m",
      "op": "math.mul",
      "args": [
        "$n.t6L_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "t6L_nd100",
      "op": "logic.ne",
      "args": [
        "$n.t6L_100m",
        "$n.t6_y"
      ]
    },
    {
      "id": "t6L_q400",
      "op": "math.divRound",
      "args": [
        "$n.t6_y",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t6L_400m",
      "op": "math.mul",
      "args": [
        "$n.t6L_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "t6L_div400",
      "op": "logic.eq",
      "args": [
        "$n.t6L_400m",
        "$n.t6_y"
      ]
    },
    {
      "id": "t6L_cA",
      "op": "logic.and",
      "args": [
        "$n.t6L_div4",
        "$n.t6L_nd100"
      ]
    },
    {
      "id": "t6L_leap",
      "op": "logic.or",
      "args": [
        "$n.t6L_cA",
        "$n.t6L_div400"
      ]
    },
    {
      "id": "t6_nl",
      "op": "logic.not",
      "args": [
        "$n.t6L_leap"
      ]
    },
    {
      "id": "t6_c28",
      "op": "logic.and",
      "args": [
        "$n.sIsFeb29",
        "$n.t6_nl"
      ]
    },
    {
      "id": "t6_dm1",
      "op": "math.sub",
      "args": [
        "$n.sD",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t6_d",
      "op": "logic.if",
      "args": [
        "$n.t6_c28",
        {
          "int": "27"
        },
        "$n.t6_dm1"
      ]
    },
    {
      "id": "t6_ym1",
      "op": "math.sub",
      "args": [
        "$n.t6_y",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t6_yadj",
      "op": "logic.if",
      "args": [
        "$n.sMLe2",
        "$n.t6_ym1",
        "$n.t6_y"
      ]
    },
    {
      "id": "t6_y365",
      "op": "math.mul",
      "args": [
        "$n.t6_yadj",
        {
          "int": "365"
        }
      ]
    },
    {
      "id": "t6_y4",
      "op": "math.divRound",
      "args": [
        "$n.t6_yadj",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t6_y100",
      "op": "math.divRound",
      "args": [
        "$n.t6_yadj",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t6_y400",
      "op": "math.divRound",
      "args": [
        "$n.t6_yadj",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t6_sumA",
      "op": "math.add",
      "args": [
        "$n.t6_y365",
        "$n.t6_y4"
      ]
    },
    {
      "id": "t6_sumB",
      "op": "math.sub",
      "args": [
        "$n.t6_y400",
        "$n.t6_y100"
      ]
    },
    {
      "id": "t6_sumAB",
      "op": "math.add",
      "args": [
        "$n.t6_sumA",
        "$n.t6_sumB"
      ]
    },
    {
      "id": "t6_bd",
      "op": "math.add",
      "args": [
        "$n.t6_sumAB",
        "$n.sDoyBase"
      ]
    },
    {
      "id": "t6_thr",
      "op": "math.add",
      "args": [
        "$n.t6_bd",
        "$n.t6_d"
      ]
    },
    {
      "id": "t10_y",
      "op": "math.add",
      "args": [
        "$n.sY",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "t10L_q4",
      "op": "math.divRound",
      "args": [
        "$n.t10_y",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t10L_4m",
      "op": "math.mul",
      "args": [
        "$n.t10L_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "t10L_div4",
      "op": "logic.eq",
      "args": [
        "$n.t10L_4m",
        "$n.t10_y"
      ]
    },
    {
      "id": "t10L_q100",
      "op": "math.divRound",
      "args": [
        "$n.t10_y",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t10L_100m",
      "op": "math.mul",
      "args": [
        "$n.t10L_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "t10L_nd100",
      "op": "logic.ne",
      "args": [
        "$n.t10L_100m",
        "$n.t10_y"
      ]
    },
    {
      "id": "t10L_q400",
      "op": "math.divRound",
      "args": [
        "$n.t10_y",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t10L_400m",
      "op": "math.mul",
      "args": [
        "$n.t10L_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "t10L_div400",
      "op": "logic.eq",
      "args": [
        "$n.t10L_400m",
        "$n.t10_y"
      ]
    },
    {
      "id": "t10L_cA",
      "op": "logic.and",
      "args": [
        "$n.t10L_div4",
        "$n.t10L_nd100"
      ]
    },
    {
      "id": "t10L_leap",
      "op": "logic.or",
      "args": [
        "$n.t10L_cA",
        "$n.t10L_div400"
      ]
    },
    {
      "id": "t10_nl",
      "op": "logic.not",
      "args": [
        "$n.t10L_leap"
      ]
    },
    {
      "id": "t10_c28",
      "op": "logic.and",
      "args": [
        "$n.sIsFeb29",
        "$n.t10_nl"
      ]
    },
    {
      "id": "t10_dm1",
      "op": "math.sub",
      "args": [
        "$n.sD",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t10_d",
      "op": "logic.if",
      "args": [
        "$n.t10_c28",
        {
          "int": "27"
        },
        "$n.t10_dm1"
      ]
    },
    {
      "id": "t10_ym1",
      "op": "math.sub",
      "args": [
        "$n.t10_y",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t10_yadj",
      "op": "logic.if",
      "args": [
        "$n.sMLe2",
        "$n.t10_ym1",
        "$n.t10_y"
      ]
    },
    {
      "id": "t10_y365",
      "op": "math.mul",
      "args": [
        "$n.t10_yadj",
        {
          "int": "365"
        }
      ]
    },
    {
      "id": "t10_y4",
      "op": "math.divRound",
      "args": [
        "$n.t10_yadj",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t10_y100",
      "op": "math.divRound",
      "args": [
        "$n.t10_yadj",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t10_y400",
      "op": "math.divRound",
      "args": [
        "$n.t10_yadj",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t10_sumA",
      "op": "math.add",
      "args": [
        "$n.t10_y365",
        "$n.t10_y4"
      ]
    },
    {
      "id": "t10_sumB",
      "op": "math.sub",
      "args": [
        "$n.t10_y400",
        "$n.t10_y100"
      ]
    },
    {
      "id": "t10_sumAB",
      "op": "math.add",
      "args": [
        "$n.t10_sumA",
        "$n.t10_sumB"
      ]
    },
    {
      "id": "t10_bd",
      "op": "math.add",
      "args": [
        "$n.t10_sumAB",
        "$n.sDoyBase"
      ]
    },
    {
      "id": "t10_thr",
      "op": "math.add",
      "args": [
        "$n.t10_bd",
        "$n.t10_d"
      ]
    },
    {
      "id": "t20_y",
      "op": "math.add",
      "args": [
        "$n.sY",
        {
          "int": "20"
        }
      ]
    },
    {
      "id": "t20L_q4",
      "op": "math.divRound",
      "args": [
        "$n.t20_y",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t20L_4m",
      "op": "math.mul",
      "args": [
        "$n.t20L_q4",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "t20L_div4",
      "op": "logic.eq",
      "args": [
        "$n.t20L_4m",
        "$n.t20_y"
      ]
    },
    {
      "id": "t20L_q100",
      "op": "math.divRound",
      "args": [
        "$n.t20_y",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t20L_100m",
      "op": "math.mul",
      "args": [
        "$n.t20L_q100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "t20L_nd100",
      "op": "logic.ne",
      "args": [
        "$n.t20L_100m",
        "$n.t20_y"
      ]
    },
    {
      "id": "t20L_q400",
      "op": "math.divRound",
      "args": [
        "$n.t20_y",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t20L_400m",
      "op": "math.mul",
      "args": [
        "$n.t20L_q400",
        {
          "int": "400"
        }
      ]
    },
    {
      "id": "t20L_div400",
      "op": "logic.eq",
      "args": [
        "$n.t20L_400m",
        "$n.t20_y"
      ]
    },
    {
      "id": "t20L_cA",
      "op": "logic.and",
      "args": [
        "$n.t20L_div4",
        "$n.t20L_nd100"
      ]
    },
    {
      "id": "t20L_leap",
      "op": "logic.or",
      "args": [
        "$n.t20L_cA",
        "$n.t20L_div400"
      ]
    },
    {
      "id": "t20_nl",
      "op": "logic.not",
      "args": [
        "$n.t20L_leap"
      ]
    },
    {
      "id": "t20_c28",
      "op": "logic.and",
      "args": [
        "$n.sIsFeb29",
        "$n.t20_nl"
      ]
    },
    {
      "id": "t20_dm1",
      "op": "math.sub",
      "args": [
        "$n.sD",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t20_d",
      "op": "logic.if",
      "args": [
        "$n.t20_c28",
        {
          "int": "27"
        },
        "$n.t20_dm1"
      ]
    },
    {
      "id": "t20_ym1",
      "op": "math.sub",
      "args": [
        "$n.t20_y",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t20_yadj",
      "op": "logic.if",
      "args": [
        "$n.sMLe2",
        "$n.t20_ym1",
        "$n.t20_y"
      ]
    },
    {
      "id": "t20_y365",
      "op": "math.mul",
      "args": [
        "$n.t20_yadj",
        {
          "int": "365"
        }
      ]
    },
    {
      "id": "t20_y4",
      "op": "math.divRound",
      "args": [
        "$n.t20_yadj",
        {
          "int": "4"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t20_y100",
      "op": "math.divRound",
      "args": [
        "$n.t20_yadj",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t20_y400",
      "op": "math.divRound",
      "args": [
        "$n.t20_yadj",
        {
          "int": "400"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "t20_sumA",
      "op": "math.add",
      "args": [
        "$n.t20_y365",
        "$n.t20_y4"
      ]
    },
    {
      "id": "t20_sumB",
      "op": "math.sub",
      "args": [
        "$n.t20_y400",
        "$n.t20_y100"
      ]
    },
    {
      "id": "t20_sumAB",
      "op": "math.add",
      "args": [
        "$n.t20_sumA",
        "$n.t20_sumB"
      ]
    },
    {
      "id": "t20_bd",
      "op": "math.add",
      "args": [
        "$n.t20_sumAB",
        "$n.sDoyBase"
      ]
    },
    {
      "id": "t20_thr",
      "op": "math.add",
      "args": [
        "$n.t20_bd",
        "$n.t20_d"
      ]
    },
    {
      "id": "ge120d",
      "op": "logic.gte",
      "args": [
        "$n.totalDaysRaw",
        {
          "int": "120"
        }
      ]
    },
    {
      "id": "ge1y",
      "op": "logic.gte",
      "args": [
        "$n.end_z",
        "$n.t1_thr"
      ]
    },
    {
      "id": "ge3y",
      "op": "logic.gte",
      "args": [
        "$n.end_z",
        "$n.t3_thr"
      ]
    },
    {
      "id": "ge6y",
      "op": "logic.gte",
      "args": [
        "$n.end_z",
        "$n.t6_thr"
      ]
    },
    {
      "id": "ge10y",
      "op": "logic.gte",
      "args": [
        "$n.end_z",
        "$n.t10_thr"
      ]
    },
    {
      "id": "ge20y",
      "op": "logic.gte",
      "args": [
        "$n.end_z",
        "$n.t20_thr"
      ]
    },
    {
      "id": "b0",
      "op": "logic.if",
      "args": [
        "$n.ge120d",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b1",
      "op": "logic.if",
      "args": [
        "$n.ge1y",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b2",
      "op": "logic.if",
      "args": [
        "$n.ge3y",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b3",
      "op": "logic.if",
      "args": [
        "$n.ge6y",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b4",
      "op": "logic.if",
      "args": [
        "$n.ge10y",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b5",
      "op": "logic.if",
      "args": [
        "$n.ge20y",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b01",
      "op": "math.add",
      "args": [
        "$n.b0",
        "$n.b1"
      ]
    },
    {
      "id": "b23",
      "op": "math.add",
      "args": [
        "$n.b2",
        "$n.b3"
      ]
    },
    {
      "id": "b45",
      "op": "math.add",
      "args": [
        "$n.b4",
        "$n.b5"
      ]
    },
    {
      "id": "b03",
      "op": "math.add",
      "args": [
        "$n.b01",
        "$n.b23"
      ]
    },
    {
      "id": "dateTierRaw",
      "op": "math.add",
      "args": [
        "$n.b03",
        "$n.b45"
      ]
    },
    {
      "id": "dtn0sub",
      "op": "math.sub",
      "args": [
        {
          "int": "120"
        },
        "$n.totalDaysRaw"
      ]
    },
    {
      "id": "dtn0",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.dtn0sub"
      ]
    },
    {
      "id": "dtn1sub",
      "op": "math.sub",
      "args": [
        "$n.t1_thr",
        "$n.end_z"
      ]
    },
    {
      "id": "dtn1",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.dtn1sub"
      ]
    },
    {
      "id": "dtn2sub",
      "op": "math.sub",
      "args": [
        "$n.t3_thr",
        "$n.end_z"
      ]
    },
    {
      "id": "dtn2",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.dtn2sub"
      ]
    },
    {
      "id": "dtn3sub",
      "op": "math.sub",
      "args": [
        "$n.t6_thr",
        "$n.end_z"
      ]
    },
    {
      "id": "dtn3",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.dtn3sub"
      ]
    },
    {
      "id": "dtn4sub",
      "op": "math.sub",
      "args": [
        "$n.t10_thr",
        "$n.end_z"
      ]
    },
    {
      "id": "dtn4",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.dtn4sub"
      ]
    },
    {
      "id": "dtn5sub",
      "op": "math.sub",
      "args": [
        "$n.t20_thr",
        "$n.end_z"
      ]
    },
    {
      "id": "dtn5",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.dtn5sub"
      ]
    },
    {
      "id": "isT0",
      "op": "logic.eq",
      "args": [
        "$n.dateTierRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "dtnStep1",
      "op": "logic.if",
      "args": [
        "$n.isT0",
        "$n.dtn0",
        "$n.dtn1"
      ]
    },
    {
      "id": "isT2",
      "op": "logic.eq",
      "args": [
        "$n.dateTierRaw",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "dtnStep2",
      "op": "logic.if",
      "args": [
        "$n.isT2",
        "$n.dtn2",
        "$n.dtnStep1"
      ]
    },
    {
      "id": "isT3",
      "op": "logic.eq",
      "args": [
        "$n.dateTierRaw",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "dtnStep3",
      "op": "logic.if",
      "args": [
        "$n.isT3",
        "$n.dtn3",
        "$n.dtnStep2"
      ]
    },
    {
      "id": "isT4",
      "op": "logic.eq",
      "args": [
        "$n.dateTierRaw",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "dtnStep4",
      "op": "logic.if",
      "args": [
        "$n.isT4",
        "$n.dtn4",
        "$n.dtnStep3"
      ]
    },
    {
      "id": "isT5",
      "op": "logic.eq",
      "args": [
        "$n.dateTierRaw",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "dtnStep5",
      "op": "logic.if",
      "args": [
        "$n.isT5",
        "$n.dtn5",
        "$n.dtnStep4"
      ]
    },
    {
      "id": "dateDaysToNextRaw",
      "op": "logic.if",
      "args": [
        "$n.ge20y",
        {
          "int": "0"
        },
        "$n.dtnStep5"
      ]
    },
    {
      "id": "activeTier",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.dateTierRaw",
        "$in.selectedTier"
      ]
    },
    {
      "id": "tenureTotalDays",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.totalDaysRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tenureYears",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.tenureYearsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tenureMonths",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.tenureMonthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tenureDays",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.tenureDaysRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "daysToNextTier",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.dateDaysToNextRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "payDaysRaw",
      "op": "lookup.exact",
      "args": [
        "$p.tierPayDays",
        "$n.activeTier"
      ],
      "field": "payDays"
    },
    {
      "id": "payDays",
      "op": "math.add",
      "args": [
        "$n.payDaysRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "monthlyPayNum",
      "op": "math.mul",
      "args": [
        "$n.effectiveMonthlySatang",
        "$n.payDays"
      ]
    },
    {
      "id": "payDays30",
      "op": "math.mul",
      "args": [
        "$n.payDays",
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "dailyPayNum",
      "op": "math.mul",
      "args": [
        "$n.checkedWage",
        "$n.payDays30"
      ]
    },
    {
      "id": "grossNum",
      "op": "logic.if",
      "args": [
        "$n.useMonthlyBasis",
        "$n.monthlyPayNum",
        "$n.dailyPayNum"
      ]
    },
    {
      "id": "grossSeveranceSatang",
      "op": "math.divRound",
      "args": [
        "$n.grossNum",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "capDays",
      "op": "logic.if",
      "args": [
        "$n.isLegacyRule",
        "$p.legacyCapDays",
        "$p.reformCapDays"
      ]
    },
    {
      "id": "capThbSatang",
      "op": "logic.if",
      "args": [
        "$n.isLegacyRule",
        "$p.legacyCapSatang",
        "$p.reformCapSatang"
      ]
    },
    {
      "id": "monthlyCapNum",
      "op": "math.mul",
      "args": [
        "$n.effectiveMonthlySatang",
        "$n.capDays"
      ]
    },
    {
      "id": "capDays30",
      "op": "math.mul",
      "args": [
        "$n.capDays",
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "dailyCapNum",
      "op": "math.mul",
      "args": [
        "$n.checkedWage",
        "$n.capDays30"
      ]
    },
    {
      "id": "capByDaysNum",
      "op": "logic.if",
      "args": [
        "$n.useMonthlyBasis",
        "$n.monthlyCapNum",
        "$n.dailyCapNum"
      ]
    },
    {
      "id": "capByDaysSatang",
      "op": "math.divRound",
      "args": [
        "$n.capByDaysNum",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "exemptCapSatang",
      "op": "math.min",
      "args": [
        "$n.capByDaysSatang",
        "$n.capThbSatang"
      ]
    },
    {
      "id": "hasPay",
      "op": "logic.gt",
      "args": [
        "$n.payDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "exemptEligible",
      "op": "logic.and",
      "args": [
        "$n.isInvoluntary",
        "$n.hasPay"
      ]
    },
    {
      "id": "cappedGrossSatang",
      "op": "math.min",
      "args": [
        "$n.grossSeveranceSatang",
        "$n.exemptCapSatang"
      ]
    },
    {
      "id": "taxExemptSatang",
      "op": "logic.if",
      "args": [
        "$n.exemptEligible",
        "$n.cappedGrossSatang",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "taxableExcessSatang",
      "op": "math.sub",
      "args": [
        "$n.grossSeveranceSatang",
        "$n.taxExemptSatang"
      ]
    },
    {
      "id": "capPlusHalfBaht",
      "op": "math.add",
      "args": [
        "$n.exemptCapSatang",
        {
          "minor": "50"
        }
      ]
    },
    {
      "id": "exceedsHalfBaht",
      "op": "logic.gt",
      "args": [
        "$n.grossSeveranceSatang",
        "$n.capPlusHalfBaht"
      ]
    },
    {
      "id": "invTaxStatus",
      "op": "logic.if",
      "args": [
        "$n.exceedsHalfBaht",
        {
          "literal": "partialTax"
        },
        {
          "literal": "taxFree"
        }
      ]
    },
    {
      "id": "activeTaxStatus",
      "op": "logic.if",
      "args": [
        "$n.isInvoluntary",
        "$n.invTaxStatus",
        {
          "literal": "noExemption"
        }
      ]
    },
    {
      "id": "taxStatus",
      "op": "logic.if",
      "args": [
        "$n.hasPay",
        "$n.activeTaxStatus",
        {
          "literal": "none"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "dailyWageSatang",
      "ref": "$n.dailyWageSatang",
      "type": "money"
    },
    {
      "id": "activeTier",
      "ref": "$n.activeTier",
      "type": "integer"
    },
    {
      "id": "payDays",
      "ref": "$n.payDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "grossSeveranceSatang",
      "ref": "$n.grossSeveranceSatang",
      "type": "money"
    },
    {
      "id": "exemptCapSatang",
      "ref": "$n.exemptCapSatang",
      "type": "money"
    },
    {
      "id": "taxExemptSatang",
      "ref": "$n.taxExemptSatang",
      "type": "money"
    },
    {
      "id": "taxableExcessSatang",
      "ref": "$n.taxableExcessSatang",
      "type": "money"
    },
    {
      "id": "taxStatus",
      "ref": "$n.taxStatus",
      "type": "text"
    },
    {
      "id": "tenureTotalDays",
      "ref": "$n.tenureTotalDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "tenureYears",
      "ref": "$n.tenureYears",
      "type": "integer",
      "unit": "years"
    },
    {
      "id": "tenureMonths",
      "ref": "$n.tenureMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "tenureDays",
      "ref": "$n.tenureDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "daysToNextTier",
      "ref": "$n.daysToNextTier",
      "type": "integer",
      "unit": "days"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "grossSeveranceSatang",
          "taxExemptSatang",
          "taxableExcessSatang",
          "payDays"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "TH-LPA-SPOT-100D-ZERO",
      "TH-LPA-SPOT-120D-30D",
      "TH-LPA-SPOT-2Y-90D",
      "TH-LPA-SPOT-5Y-180D",
      "TH-LPA-SPOT-20Y-400D",
      "TH-LPA-CAL-119D-VS-120D",
      "TH-LPA-REG394-HIGH-EARNER-CAP",
      "TH-LPA-LEGACY126-CAP",
      "TH-LPA-RETIREMENT-EXCLUDED",
      "TH-LPA-LEAP-FEB29-CLAMP"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
