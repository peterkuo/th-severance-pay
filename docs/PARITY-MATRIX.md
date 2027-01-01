# Parity Matrix: `th-severance-pay` A-Track `calculator-kit` Migration

- **Baseline SHA**: `d34514002852dd328934f5b403b74e791cb20ece`
- **Active Rule Window**: `2023-01-01` to `2026-12-31` (`reviewDue: 2026-12-31`, `Asia/Bangkok` UTC+7 — **not** pushed forward during migration)
- **Law Spec**: [LAW-SPEC.md](LAW-SPEC.md) (`R0-VERIFIED`, LPA Sec. 118 6-tier severance; Ministerial Regulation No. 394 B.E. 2567 & legacy No. 126 tax caps preserved)
- **Differential Harness**: 2,549 cases (38 independent Oracles + boundary dates + 1,500 seeded random + invalid/extreme), 0 regressions, 0 unresolved, 7,647 property invariants passed, 2 legacy IEEE-754 float bug fixes confirmed.

| Feature ID | Existing Capability / Selling Point | Disposition | Verification |
| --- | --- | --- | --- |
| TH-01 | LPA B.E. 2541 / Amendment No. 7 B.E. 2562 §118 6-tier severance table (`0 / 30 / 90 / 180 / 240 / 300 / 400` days) | `preserved` | 38 Oracles + 2,549-case 3-way diff |
| TH-02 | Monthly salary (`÷30`) and daily wage dual basis | `preserved` | `verify.mjs` + Oracles + diff |
| TH-03 | Preserving exact `monthlyBasis` when toggling monthly → daily → reload → monthly | `corrected` | Fixed IEEE-754 float bug on `1142115.15 / 30` (`3807050.4999999995` dropped basis, off by ฿1.50) via exact BigInt `divRoundBigInt(..., 30n, 'HALF_UP')` |
| TH-04 | Exact inclusive start/end calendar tenure (119d vs 120d, 1/3/6/10/20y, Feb 29 non-leap clamp to Feb 28, days to next tier) | `preserved` | Exact Gregorian integer DAG (`1900-01-01`..`9999-12-31`), century `2100` & Feb 29 Oracles |
| TH-05 | Blank / invalid / reversed date retraction (hides hero/chart, disables `#copySummary`, flags `aria-invalid`) | `preserved` | `regression.test.mjs` + R230 `datesField` probe |
| TH-06 | Min. Reg. No. 394 (400d / ฿600,000) vs legacy No. 126 (300d / ฿300,000) PIT exemption cap | `preserved` | Oracles + R230 `reg394PitCap600k` boundary |
| TH-07 | Involuntary dismissal vs retirement / fixed-term expiry (0 PIT exemption) | `preserved` | Oracles + retirement invariant across 2,549 cases |
| TH-08 | Interactive pure SVG 6-tier ladder chart with red dashed PIT cap line & tap-to-select bar | `preserved` | Smoke + dual-viewport screenshots |
| TH-09 | `th` + `en` `(A)`-class Beta UI with `#language` inside `?` dialog, 18-language `directory-names.json` | `preserved` | `verify.mjs` + extreme locale smoke |
| TH-10 | R110/R053 `#moreApps` (dialog bottom) + `#share` (dialog top) + `offline.html` exact allowlist + `history.mjs` CSP isolation | `preserved` | `verify.mjs` + `browser-bundle.mjs` archive guard |
| TH-11 | `LAW_META` & UTC+7 `Asia/Bangkok` non-blocking `#lawWarning` yellow banner on `2027-01-01+` | `preserved` | `regression.test.mjs` (`checkLawReviewDue`) |
| TH-12 | Existing `th-severance-pay.state.v1` localStorage key, `manifest.webmanifest` (`scope`/`start_url`), undo toast (`R098`), SW precache | `preserved` | Rollback drill + `sw.js` + `stability-smoke` 8/8 |
