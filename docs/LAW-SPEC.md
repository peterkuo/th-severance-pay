# LAW-SPEC: Thailand Labor Protection Act Sec. 118 Severance Pay (`th-severance-pay`)

## 1. Metadata & Effective Window
- **App Slug**: `th-severance-pay`
- **Jurisdiction**: Thailand (TH — Department of Labour Protection and Welfare / MOL)
- **Statute / Scheme**: Labour Protection Act B.E. 2541 Sec. 118 (as amended by Act No. 7 B.E. 2562) — 6-Tier Statutory Severance Pay (30 / 90 / 180 / 240 / 300 / 400 Days)
- **Active Law Window**: `2019-05-05` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: THB (฿); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Department of Labour Protection and Welfare (DLPW / MOL) | Labour Protection Act (No. 7) B.E. 2562 — Section 118 Statutory Severance Pay Table (30–400 Days) | https://www.labour.go.th/ |
| S2 | Ministry of Labour Thailand (MOL) | Termination Without Cause & Statutory Retirement Severance Guidelines | https://www.mol.go.th/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlySalaryThb` | number | `> 0` | `30000` | Last monthly wage rate (base salary + fixed regular allowances; `dailyWage = monthlySalaryThb / 30`). |
| `serviceDays` | integer | `>= 0` | `365` | Continuous length of employment in days (or years). |

### 3.2 Core Statutory Constants (LPA Sec. 118, S1, S2)
- `< 120 days`: **`0 days`**
- `120 days to < 1 year`: **`30 days`**
- `1 year to < 3 years`: **`90 days`**
- `3 years to < 6 years`: **`180 days`**
- `6 years to < 10 years`: **`240 days`**
- `10 years to < 20 years`: **`300 days`**
- `>= 20 years`: **`400 days`**

### 3.3 Exact Calculation Algorithm
```text
dailyWage = monthlySalaryThb / 30
severanceDays = lookupSec118Days(serviceDays) # 0, 30, 90, 180, 240, 300, 400
severancePayThb = round2(dailyWage * severanceDays)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (100 days < 120 days -> 0 days -> THB 0)**: `monthlySalaryThb=30000, serviceDays=100, severanceDays=0, severancePayThb=0` (S1).
2. **Case 2 (120 days exact -> 30 days -> THB 30,000)**: `monthlySalaryThb=30000, serviceDays=120, severanceDays=30, severancePayThb=30000` (S1).
3. **Case 3 (2 years -> 90 days -> THB 90,000)**: `monthlySalaryThb=30000, serviceYears=2, severanceDays=90, severancePayThb=90000` (S1).
4. **Case 4 (5 years -> 180 days -> THB 180,000)**: `monthlySalaryThb=30000, serviceYears=5, severanceDays=180, severancePayThb=180000` (S1).
5. **Case 5 (20 years -> 400 days -> THB 400,000)**: `monthlySalaryThb=30000, serviceYears=20, severanceDays=400, severancePayThb=400000` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Thailand LPA Sec. 118 6-tier severance table (30/90/180/240/300/400 days) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B13 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched all 6 LPA Sec. 118 tiers (30-400 days), /30 daily wage, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
