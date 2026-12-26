# TH Severance Pay 6-Tier (`th-severance-pay`)

**Live App**: https://peterkuo.github.io/th-severance-pay/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable statutory severance pay and PIT tax-exemption calculator for employees in Thailand (`TH` region only). Covers all **6 statutory tiers** under the **Thailand Labour Protection Act (LPA) Section 118** (`120d: 30d`, `1y: 90d`, `3y: 180d`, `6y: 240d`, `10y: 300d`, `20y+: 400d`) and the **400-day / ฿600,000 THB Personal Income Tax (PIT) exemption** under **Ministerial Regulation No. 394** (current 2025–2026 rule).

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Monthly salaries convert to daily wage via `÷ 30` per Thai LPA rules. Advance notice pay (payment in lieu) and unused annual leave are separate entitlements not included here.

## Features

- **6-Tier Statutory Severance Calculator**: Choose a tier directly (`120d–1y` through `20y+`) or switch to **Exact Start / End Dates** to compute calendar tenure, verify the 120-day cutoff, and see days remaining to the next tier.
- **Monthly (÷30) & Daily Wage Basis**: Supports both monthly salary and daily wage workers in THB.
- **400-Day / ฿600,000 PIT Exemption Breakdown**: Shows gross severance, PIT-exempt portion, and taxable excess, with toggles in Help (`?`) for **2024+ Reform (Min. Reg. No. 394)** vs. **Legacy (300d / ฿300k)** and **Involuntary Dismissal** vs. **Retirement / Fixed-Term Expiry** (which does not qualify for the statutory exemption).
- **Interactive 6-Tier Ladder Chart**: Pure inline SVG bar chart comparing all 6 statutory tiers against the PIT exemption ceiling; tap any bar to jump to that tier.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies, zero data uploads.
- **Languages**: Supports Thai (`th`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`TH`), with unsupported primary browser languages falling back to English.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/th-severance-pay/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
