// Регулятор по правилу 10 lad-lite. Без зависимостей, рядом лежит controls.css.
//
//   import { param } from './controls.js';
//   param(panel, { label: 'Угол', min: -180, max: 180, value: 74, unit: '°',
//                  mark: 'ray', hint: 'Направление перехода', onInput: v => draw(v) });
//
// spec: label, min, max, step, value, start, unit, onInput
//       mark  — что параметр делает с материалом:
//               'ray' (угол) | 'square' (размер) | 'curve' (спад) | 'corner' (скругление)
//               | 'bevel' (фаска) | 'stroke' (толщина) | 'blur' (размытие) | 'grain' (зерно)
//               | 'wave' (искажение) | 'merge' (слияние) | null
//               или своя функция (t, value) => разметка svg 14×14; t — доля диапазона
//       band  — 'data' рисует широкую полосу из чисел, которые вернёт data()
//       hint  — одна строка пояснения, выезжает по задержке курсора
//
//   const box = panel(host, 'Студия');          // сворачивается вся панель
//   const body = group(box, 'Материал');        // сворачивается каждая группа
//   param(body, { label: 'Зерно', … });

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const snap = (v, step) => +(Math.round(v / step) * step).toFixed(10);
const decimals = step => (String(step).split('.')[1] || '').length;
const tidy = (n, dec) => n.toFixed(dec).replace('-', '−');

// пока крутят ручки и полторы секунды после — подсказкам не время
let quietUntil = 0;

function drawMark(kind, t, value) {
  if (typeof kind === 'function') return kind(t, value);
  const f = n => n.toFixed(2);
  const line = 'fill="none" stroke="currentColor"';
  if (kind === 'corner') {
    const r = t * 10;
    return `<path d="M2 12V${f(2 + r)}A${f(r)} ${f(r)} 0 0 1 ${f(2 + r)} 2H12" ${line} stroke-width="1.1"/>`;
  }
  if (kind === 'bevel') {
    const c = t * 9;
    return `<path d="M2 12V${f(2 + c)}L${f(2 + c)} 2H12" ${line} stroke-width="1.1" stroke-linejoin="round"/>`;
  }
  if (kind === 'stroke') {
    return `<line x1="1" y1="7" x2="13" y2="7" stroke="currentColor" stroke-width="${f(0.6 + t * 9)}"/>`;
  }
  if (kind === 'blur') {
    return `<circle cx="7" cy="7" r="${f(2.5 + t * 4)}" fill="currentColor" opacity=".18"/>
      <circle cx="7" cy="7" r="${f(2.5 + t * 2)}" fill="currentColor" opacity=".3"/>
      <circle cx="7" cy="7" r="2.5" fill="currentColor"/>`;
  }
  if (kind === 'grain') {
    const dots = [[3, 3], [7, 2], [11, 4], [4, 7], [9, 6], [12, 9], [2, 11], [6, 11], [10, 12], [7, 8], [1, 6], [12, 1]];
    return dots.slice(0, Math.round(1 + t * (dots.length - 1)))
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="1.2" height="1.2" fill="currentColor"/>`).join('');
  }
  if (kind === 'wave') {
    const pts = Array.from({ length: 25 }, (_, i) => `${f(1 + i / 2)},${f(7 + Math.sin(i / 24 * Math.PI * 3) * t * 5.5)}`);
    return `<polyline points="${pts.join(' ')}" ${line} stroke-width="1.1" stroke-linejoin="round"/>`;
  }
  if (kind === 'merge') {
    const d = 4.5 - t * 3.2;
    return `<circle cx="${f(7 - d)}" cy="7" r="2.6" ${line}/><circle cx="${f(7 + d)}" cy="7" r="2.6" ${line}/>`;
  }
  if (kind === 'ray') {
    const a = value * Math.PI / 180;
    return `<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1" opacity=".3"/>
      <line x1="7" y1="7" x2="${(7 + 5.5 * Math.cos(a)).toFixed(2)}" y2="${(7 + 5.5 * Math.sin(a)).toFixed(2)}"
        stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>`;
  }
  if (kind === 'square') {
    const s = 3 + t * 9;
    return `<rect x="${(7 - s / 2).toFixed(2)}" y="${(7 - s / 2).toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}"
      fill="none" stroke="currentColor" stroke-width="1"/>`;
  }
  if (kind === 'curve') {
    const e = 1 + t * 2.2;
    const pts = Array.from({ length: 17 }, (_, i) => {
      const x = i / 16;
      const y = 1 - Math.pow(x, e) / (Math.pow(x, e) + Math.pow(1 - x, e));
      return `${(0.5 + x * 13).toFixed(2)},${(2.5 + y * 9).toFixed(2)}`;
    });
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.1"
      stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  return '';
}

function drawBand(values, t) {
  const h = 18, w = 100, peak = Math.max(...values, 1e-9), bw = w / values.length;
  return values.map((v, i) => {
    const bh = v / peak * h;
    return `<rect x="${(i * bw).toFixed(2)}" y="${(h - bh).toFixed(2)}" width="${(bw - 0.35).toFixed(2)}"
      height="${bh.toFixed(2)}" fill="currentColor" opacity="${i / values.length < t ? .42 : .15}"/>`;
  }).join('');
}

// chevron-down из Lucide (MIT), вложен, чтобы кит не зависел от спрайта страницы
const CHEVRON = `<svg class="lad-fold-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

function fold(host, className, title) {
  const el = document.createElement('details');
  el.className = className;
  el.open = true;
  el.innerHTML = `<summary>${CHEVRON}<span></span></summary><div class="lad-fold-body"></div>`;
  el.querySelector('summary span').textContent = title;
  host.append(el);
  return el.querySelector('.lad-fold-body');
}

export const panel = (host, title) => fold(host, 'lad-fold lad-panel', title);
export const group = (host, title) => fold(host, 'lad-fold lad-group', title);

export function param(host, spec) {
  const { label, min = 0, max = 100, step = 1, unit = '', mark = null, band = null,
          data = null, hint = '', onInput, onCommit } = spec;
  const span = max - min;
  const start = spec.start ?? spec.value ?? min;
  const dec = decimals(step);
  let value = spec.value ?? start;

  const el = document.createElement('div');
  el.className = 'lad-p';
  el.tabIndex = 0;
  el.innerHTML =
    `<span class="lad-p-label"></span>` +
    (mark ? `<svg class="lad-p-mark" viewBox="0 0 14 14" fill="none"></svg>` : '') +
    `<span class="lad-p-num"></span>` +
    `<span class="lad-p-unit"></span>` +
    (band ? `<div class="lad-p-band"><svg viewBox="0 0 100 18" preserveAspectRatio="none"></svg></div>` : '') +
    `<div class="lad-p-line"><div class="lad-p-fill"></div></div>` +
    (hint ? `<div class="lad-p-hint"></div>` : '');

  const $label = el.querySelector('.lad-p-label');
  const $num = el.querySelector('.lad-p-num');
  const $unit = el.querySelector('.lad-p-unit');
  const $fill = el.querySelector('.lad-p-fill');
  const $mark = el.querySelector('.lad-p-mark');
  const $band = el.querySelector('.lad-p-band svg');
  const $hint = el.querySelector('.lad-p-hint');

  $label.textContent = label;
  $unit.textContent = unit;
  if ($hint) $hint.textContent = hint;

  const widest = Math.max(tidy(min, dec).length, tidy(max, dec).length);

  const show = fire => {
    const t = (value - min) / span;
    $num.textContent = tidy(value, dec);
    $fill.style.width = (t * 100) + '%';
    if ($mark) $mark.innerHTML = drawMark(mark, t, value);
    if ($band) $band.innerHTML = drawBand(data ? data() : [], t);
    if (fire) onInput?.(value);
  };
  show(false);

  const openEditor = () => {
    if (el.querySelector('.lad-p-edit')) return;
    const input = document.createElement('input');
    input.className = 'lad-p-edit';
    input.style.width = (widest + 1) + 'ch';
    input.value = tidy(value, dec).replace('−', '-');
    $num.replaceWith(input);
    input.focus();
    input.select();
    let finished = false;
    const finish = ok => {
      if (finished) return;
      finished = true;
      const n = parseFloat(input.value.replace(',', '.').replace('−', '-'));
      if (ok && Number.isFinite(n)) value = clamp(snap(n, step), min, max);
      input.replaceWith($num);
      show(true);
      if (ok && Number.isFinite(n)) onCommit?.();
    };
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
      e.stopPropagation();
    });
    input.addEventListener('blur', () => finish(true));
  };

  // Пока строка держит захват указателя, click прилетает в неё, а не в число.
  // Поэтому щелчок ловится здесь: отпустили, не сдвинувшись, — щелчок по тому,
  // на чём нажали.
  el.addEventListener('pointerdown', down => {
    if (down.button || el.querySelector('.lad-p-edit')) return;
    el.setPointerCapture(down.pointerId);
    const anchor = down.clientX, from = value, target = down.target;
    let moved = false, done = false;
    const move = e => {
      if (done) return;
      if (!moved && Math.abs(e.clientX - anchor) < 3) return;
      if (!moved) { moved = true; el.classList.add('is-live'); quietUntil = Infinity; }
      const fine = e.shiftKey ? 0.25 : 1;
      value = clamp(snap(from + (e.clientX - anchor) * (span / 240) * fine, step), min, max);
      show(true);
    };
    const up = () => {
      if (done) return;
      done = true;
      if (moved) quietUntil = Date.now() + 1500;
      el.classList.remove('is-live');
      for (const type of ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) {
        el.removeEventListener(type, type === 'pointermove' ? move : up);
      }
      if (moved) onCommit?.();
      if (!moved && (target === $num || target === $unit)) openEditor();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  });

  el.addEventListener('dblclick', () => { value = start; show(true); onCommit?.(); });

  el.addEventListener('keydown', e => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    value = clamp(snap(value + dir * step * (e.shiftKey ? 10 : 1), step), min, max);
    show(true);
    onCommit?.();
  });

  if ($hint) {
    let timer = 0;
    const hide = () => { clearTimeout(timer); $hint.style.height = '0px'; el.classList.remove('is-hint'); };
    const peek = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Date.now() < quietUntil) return;
        $hint.style.height = $hint.scrollHeight + 'px';
        el.classList.add('is-hint');
      }, 600);
    };
    el.addEventListener('pointerenter', peek);
    el.addEventListener('mouseenter', peek);
    el.addEventListener('pointerleave', hide);
    el.addEventListener('mouseleave', hide);
    el.addEventListener('pointerdown', hide);
  }

  host.append(el);
  return {
    el,
    get: () => value,
    set: v => { value = clamp(snap(v, step), min, max); show(false); },
    redraw: () => show(false),
  };
}
