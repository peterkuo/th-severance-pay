'use strict';

const el = id => document.getElementById(id);
const storageKey = 'th-severance-pay.language';
const stateKey = 'th-severance-pay.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  wageMode: 'monthly',
  wage: 45000,
  inputMode: 'tier',
  selectedTier: 4,
  startDate: '2020-01-01',
  endDate: '2026-12-31',
  taxRule: 'reform2024',
  terminationType: 'involuntary'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatThb(amount) {
  return '฿' + Math.round(amount).toLocaleString('en-US');
}

function formatCompactThb(amount) {
  if (amount >= 1000000) return '฿' + (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return '฿' + Math.round(amount / 1000) + 'k';
  return '฿' + Math.round(amount);
}

function updateLawNotice() {
  const banner = el('lawWarning');
  banner.hidden = !needsLawReview();
  banner.textContent = currentLang() === 'en'
    ? 'Review due. Check the latest official guidance before using these estimates.'
    : 'ถึงเวลาทบทวนข้อมูล โปรดตรวจสอบประกาศล่าสุดของทางการก่อนใช้ผลคำนวณ';
  for (const node of document.querySelectorAll('.law-source')) {
    node.textContent = LAW_META.taxYear + ' · ' + LAW_META.authority;
    node.title = LAW_META.officialUrl;
  }
}
document.addEventListener('visibilitychange', updateLawNotice);
window.addEventListener('pageshow', updateLawNotice);

function translate() {
  updateLawNotice();
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'th-severance-pay', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderLadderChart(result) {
  const svg = el('tierSvg');
  if (!svg) return;
  const W = 640;
  const H = 228;
  const pad = { top: 26, right: 20, bottom: 38, left: 64 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxGross = Math.max(result.ladder[5].gross, result.exemptCapThb * 1.1, 10000);
  const yMax = Math.ceil(maxGross / 100000) * 100000 || maxGross;
  const yOf = v => pad.top + (1 - Math.min(yMax, Math.max(0, v)) / yMax) * plotH;

  const nodes = [];

  // 4 horizontal gridlines
  for (let i = 0; i <= 4; i++) {
    const val = (yMax * i) / 4;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, formatCompactThb(val)));
  }

  // 6 tier bars
  const slotW = plotW / result.ladder.length;
  const barW = Math.min(54, slotW * 0.56);
  const shortLabels = ['120d+', '1y+', '3y+', '6y+', '10y+', '20y+'];

  result.ladder.forEach((item, idx) => {
    const cx = pad.left + slotW * (idx + 0.5);
    const bx = cx - barW / 2;
    const baseY = yOf(0);
    const topY = yOf(item.gross);

    // Clickable hit zone per tier
    const barGroup = svgEl('g', { 'data-chart-tier': item.tier, style: 'cursor:pointer' });

    if (item.active) {
      barGroup.append(svgEl('rect', {
        x: cx - slotW * 0.44, y: pad.top - 6, width: slotW * 0.88, height: plotH + 34,
        rx: 8, fill: '#2f5746', 'fill-opacity': 0.08
      }));
    }

    // Exempt portion (bottom)
    if (item.exempt > 0) {
      const exTopY = yOf(item.exempt);
      barGroup.append(svgEl('rect', {
        x: bx, y: exTopY, width: barW, height: Math.max(2, baseY - exTopY),
        rx: item.taxable > 0 ? 0 : 4,
        fill: item.active ? '#2f5746' : '#6c8d7d'
      }));
    }

    // Taxable excess portion (top)
    if (item.taxable > 0) {
      const splitY = item.exempt > 0 ? yOf(item.exempt) : baseY;
      barGroup.append(svgEl('rect', {
        x: bx, y: topY, width: barW, height: Math.max(2, splitY - topY),
        rx: 4,
        fill: item.active ? '#c57b27' : '#d6a468'
      }));
    }

    // Gross amount label above bar
    barGroup.append(svgEl('text', {
      x: cx, y: Math.max(13, topY - 6),
      'text-anchor': 'middle',
      fill: item.active ? '#252f28' : '#5b665e',
      'font-size': item.active ? 11.5 : 10.5,
      'font-weight': item.active ? 700 : 500
    }, formatCompactThb(item.gross)));

    // Tier tenure label below X-axis
    barGroup.append(svgEl('text', {
      x: cx, y: H - 20,
      'text-anchor': 'middle',
      fill: item.active ? '#2f5746' : '#5b665e',
      'font-size': 11.5,
      'font-weight': item.active ? 700 : 600
    }, shortLabels[idx]));

    // Days label below tenure
    barGroup.append(svgEl('text', {
      x: cx, y: H - 6,
      'text-anchor': 'middle',
      fill: '#5b665e',
      'font-size': 10
    }, item.payDays + 'd'));

    nodes.push(barGroup);
  });

  // PIT tax-exempt cap horizontal line (only when involuntary dismissal)
  if (state.terminationType === 'involuntary' && result.exemptCapThb <= yMax) {
    const capY = yOf(result.exemptCapThb);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: capY, x2: W - pad.right, y2: capY,
      stroke: '#a63429', 'stroke-width': 1.6, 'stroke-dasharray': '5 4'
    }));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = evaluateSeverance(state);
  state = result.config;

  // Hero card
  const tierPill = el('tierPill');
  tierPill.textContent = result.activeTier > 0
    ? t.tierBadge.replace('{n}', String(result.activeTier)).replace('{d}', String(result.payDays))
    : t.tier0Badge;

  const taxPill = el('taxPill');
  const statusMap = {
    taxFree: t.taxStatusFree,
    partialTax: t.taxStatusPartial,
    noExemption: t.taxStatusNoExemption,
    none: t.taxStatusNone
  };
  taxPill.dataset.status = result.taxStatus;
  taxPill.textContent = statusMap[result.taxStatus];

  el('severanceValue').textContent = formatThb(result.grossSeverance);
  el('subMetric').textContent = t.subMetric
    .replace('{d}', String(result.payDays))
    .replace('{mo}', result.monthsEquiv.toFixed(1))
    .replace('{daily}', Math.round(result.dailyWage).toLocaleString('en-US'));

  el('heroExemptVal').textContent = formatThb(result.taxExempt);
  el('heroTaxableVal').textContent = formatThb(result.taxableExcess);
  el('heroTaxableVal').classList.toggle('warn-text', result.taxableExcess > 0.5);

  // Wage controls
  const isMonthly = state.wageMode === 'monthly';
  el('wageLabel').textContent = isMonthly ? t.wageLabelMonthly : t.wageLabelDaily;
  const stepDelta = isMonthly ? 5000 : 100;
  el('wageDown').textContent = '−' + stepDelta.toLocaleString('en-US');
  el('wageUp').textContent = '+' + stepDelta.toLocaleString('en-US');

  const wageInput = el('wage');
  wageInput.min = isMonthly ? '1000' : '33.33';
  wageInput.max = isMonthly ? '3000000' : '100000';
  wageInput.step = '0.01';
  if (state.monthlyBasis) el('wageLabel').textContent += ' ≈ (' + state.monthlyBasis.toLocaleString('en-US') + ' ÷ 30)';
  if (document.activeElement !== wageInput) wageInput.value = String(state.wage);

  // Active button states
  for (const btn of document.querySelectorAll('[data-wage-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.wageMode === state.wageMode));
  }
  for (const btn of document.querySelectorAll('[data-input-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.inputMode === state.inputMode));
  }
  for (const btn of document.querySelectorAll('[data-tier]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.tier) === result.activeTier));
  }
  for (const btn of document.querySelectorAll('[data-tier-days]')) {
    const tierIdx = Number(btn.dataset.tierDays) - 1;
    btn.textContent = t.daysShort.replace('{d}', String(SEVERANCE_TIERS[tierIdx].payDays));
  }
  for (const btn of document.querySelectorAll('[data-tax-rule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxRule === state.taxRule));
  }
  for (const btn of document.querySelectorAll('[data-term-type]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.termType === state.terminationType));
  }

  // Tier vs Dates panel visibility
  const showDates = state.inputMode === 'dates';
  el('tierPanel').hidden = showDates;
  el('datesPanel').hidden = !showDates;

  const startInput = el('startDate');
  const endInput = el('endDate');
  if (document.activeElement !== startInput) startInput.value = state.startDate;
  if (document.activeElement !== endInput) endInput.value = state.endDate;

  const badWage = !wageInput.validity.valid;
  el('wageError').hidden = !badWage;
  const incomplete = badWage || (showDates && !result.tenure?.valid);
  document.querySelector('.hero-card').hidden = incomplete;
  document.querySelector('.chart-card').hidden = incomplete;
  el('copySummary').disabled = incomplete;
  endInput.setAttribute('aria-invalid', String(showDates && !result.tenure?.valid));
  if (showDates && result.tenure) {
    if (!result.tenure.valid) {
      el('tenureSummary').textContent = t.tenureInvalid;
      el('nextTierHint').textContent = '';
    } else {
      el('tenureSummary').textContent = t.tenureSummary
        .replace('{y}', String(result.tenure.years))
        .replace('{m}', String(result.tenure.months))
        .replace('{d}', String(result.tenure.days))
        .replace('{total}', result.tenure.totalDays.toLocaleString('en-US'));
      if (result.tenure.nextTier) {
        el('nextTierHint').textContent = t.nextTierHint
          .replace('{days}', String(result.tenure.daysToNext))
          .replace('{next}', String(result.tenure.nextTier.tier))
          .replace('{nextPay}', String(result.tenure.nextTier.payDays));
      } else {
        el('nextTierHint').textContent = t.maxTierHint;
      }
    }
  }

  // Chart legend & breakdown
  el('legendCapText').textContent = t.chartLegendCap.replace('{cap}', String(Math.round(result.rule.capThb / 1000)));
  el('bdDaily').textContent = '฿' + result.dailyWage.toLocaleString('en-US', { maximumFractionDigits: 2 });
  el('bdDays').textContent = t.daysShort.replace('{d}', String(result.payDays));
  el('bdExemptCap').textContent = state.terminationType === 'involuntary' ? formatThb(result.exemptCapThb) : '฿0';
  el('bdTaxable').textContent = formatThb(result.taxableExcess);

  renderLadderChart(result);
}

// Switching display units alone must not compound whole-baht rounding.
// Event wiring
for (const btn of document.querySelectorAll('[data-wage-mode]')) {
  btn.onclick = () => {
    const nextMode = btn.dataset.wageMode;
    if (nextMode === state.wageMode) return;
    const basis = state.wageMode === 'monthly' ? state.wage : state.monthlyBasis ?? state.wage * 30;
    state = normalizeConfig({ ...state, wageMode: nextMode, monthlyBasis: basis,
      wage: nextMode === 'daily' ? basis / 30 : basis });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-input-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, inputMode: btn.dataset.inputMode });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tier]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, inputMode: 'tier', selectedTier: Number(btn.dataset.tier) });
    saveState();
    render();
  };
}

el('tierSvg').onclick = e => {
  const g = e.target.closest?.('[data-chart-tier]');
  if (!g) return;
  const tier = Number(g.getAttribute('data-chart-tier'));
  if (tier >= 1 && tier <= 6) {
    state = normalizeConfig({ ...state, inputMode: 'tier', selectedTier: tier });
    saveState();
    render();
  }
};

function updateWage(next) {
  state = normalizeConfig({ ...state, wage: next, monthlyBasis: null });
  saveState();
  render();
}

el('wageDown').onclick = () => {
  const delta = state.wageMode === 'monthly' ? 5000 : 100;
  updateWage(state.wage - delta);
};
el('wageUp').onclick = () => {
  const delta = state.wageMode === 'monthly' ? 5000 : 100;
  updateWage(state.wage + delta);
};
el('wage').oninput = () => {
  if (!el('wage').validity.valid) {
    el('wageError').textContent = el('wage').min + '–' + el('wage').max + ' THB';
    render();
    return;
  }
  const v = Number(el('wage').value);
  const min = state.wageMode === 'monthly' ? 1000 : 33.33;
  if (Number.isFinite(v) && v >= min) updateWage(v);
};

el('startDate').oninput = () => {
  state = normalizeConfig({ ...state, startDate: el('startDate').value });
  saveState();
  render();
};
el('endDate').oninput = () => {
  state = normalizeConfig({ ...state, endDate: el('endDate').value });
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-tax-rule]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxRule: btn.dataset.taxRule });
    saveState();
    render();
  };
}
for (const btn of document.querySelectorAll('[data-term-type]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, terminationType: btn.dataset.termType });
    saveState();
    render();
  };
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateSeverance(state);
  const tierLabel = res.activeTier > 0
    ? t.tierBadge.replace('{n}', String(res.activeTier)).replace('{d}', String(res.payDays))
    : t.tier0Badge;
  const text = t.summaryTemplate
    .replace('{wage}', state.wage.toLocaleString('en-US'))
    .replace('{mode}', state.wageMode === 'monthly' ? t.wageModeMonthly : t.wageModeDaily)
    .replace('{daily}', Math.round(res.dailyWage).toLocaleString('en-US'))
    .replace('{tierLabel}', tierLabel)
    .replace('{days}', String(res.payDays))
    .replace('{gross}', Math.round(res.grossSeverance).toLocaleString('en-US'))
    .replace('{exempt}', Math.round(res.taxExempt).toLocaleString('en-US'))
    .replace('{taxable}', Math.round(res.taxableExcess).toLocaleString('en-US'));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
