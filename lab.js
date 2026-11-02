const STUDIO = document.body.dataset.studio === 'true';
// ---------- параметры ----------
// rebuild: true — параметр запекается в карту сцены, пересобирается по отпусканию ползунка
// третий элемент секции — подсказка в панели
const SECTIONS = [
  ['Свет', [
    ['count',     'Зайчиков',       1, 10, 1],
    ['width',     'Ширина',         0.01, 0.6, 0.005],
    ['len',       'Длина (5 = ∞)',  0.05, 5, 0.01],
    ['spread',    'Дисперсия',      0, 6, 0.01],
    ['softness',  'Мягкость',       0, 1, 0.01],
    ['glow',      'Свечение',       0, 1, 0.01],
    ['angle',     'Угол',           -180, 180, 1],
    ['scatter',   'Разброс',        0, 2, 0.01],
    ['variety',   'Разнообразие',   0, 1, 0.01],
    ['curve',     'Изгиб',          -1.5, 1.5, 0.01],
    ['warp',      'Волна',          0, 1, 0.01],
    ['intensity', 'Яркость',        0, 4, 0.01],
    ['sat',       'Насыщенность',   0, 2, 0.01],
  ], 'Перемешать — новая раскладка зайчиков с теми же настройками.'],
  ['Движение', [
    ['sway',      'Качание',        0, 0.6, 0.005],
    ['speed',     'Скорость',       0, 3, 0.01],
    ['parallax',  'Параллакс',      0, 1, 0.01],
  ], 'Параллакс заметен только при прокрутке.'],
  ['Стена', [
    ['dim',       'Полутень',       0, 0.3, 0.005],
    ['colorAmt',  'Цвет на белом',  0, 1.5, 0.01],
    ['addGain',   'Добавочный свет', 0, 1, 0.01],
  ]],
  ['Тени', [
    ['lightTilt', 'Наклон света, °', 0, 75, 0.5],
    ['linkDir',   'Направление = угол зайчиков', 'bool'],
    ['shadowDir', 'Направление',    -180, 180, 1],
    ['uiH',       'Высота элементов, px', 0, 40, 0.5],
    ['shadowStr', 'Плотность',      0, 1, 0.01],
    ['shadowDark','Темнота под зайчиком', 0, 1, 0.01],
    ['shadowAmb', 'Тень без зайчика', 0, 0.5, 0.01],
    ['shadowSoft','Размытие, px',   0, 16, 0.5, true],
    ['textShadow','Тень текста',    0, 1, 0.01],
  ], 'Тень отбрасывают элементы с материалом «тень» или «тёмные». Длина тени = высота × наклон света: наклон общий для всей сцены, высота своя у элементов и у стекла (в «Стекле»). При наклоне 0 тени спрятаны под элементами. Плотность — сколько света элемент заслоняет, темнота — насколько темнеет место, откуда свет ушёл. Всё это действует и на стекло.'],
  ['Стекло', [
    ['bevel',     'Скругление, px', 1, 60, 0.5, true],
    ['glassH',    'Высота стекла',  0, 150, 1],
    ['ior',       'Преломление',    1, 2, 0.01],
    ['disp',      'Радуга стекла',  0, 1, 0.01],
    ['caustic',   'Каустика',       0, 1, 0.01],
    ['causticSoft','Мягкость каустики', 0, 8, 0.1],
    ['absorb',    'Тень стекла',    0, 1, 0.01],
    ['tone',      'Тон стекла',     0, 0.3, 0.005],
    ['rimWidth',  'Фаска, px',      1, 12, 0.5, true],
    ['rim',       'Блик фаски',     0, 1, 0.01],
    ['rimShade',  'Тень фаски',     0, 1, 0.01],
    ['rimAmb',    'Блик без зайчика', 0, 1, 0.01],
    ['frost',     'Матовость, px',  0, 30, 0.5],
    ['lens',      'Объём (линза)',  0, 1, 0.01],
    ['lensRefr',  'Искажение фона', 0, 40, 0.5],
    ['lensEnv',   'Свет окружения', 0, 1, 0.01],
    ['reflect',   'Отражение',      0, 1, 0.01],
    ['envDark',   'Тёмные зоны студии', 0, 1, 0.01],
    ['irid',      'Плёнка (перелив)', 0, 1, 0.01],
  ], 'Каустика и преломление видны там, где через стекло проходит зайчик. Фаска бликует со стороны, откуда падает свет (направление — в «Тенях»).'],
  ['Блики', [
    ['fxGain',    'Свет на тёмном', 0, 2, 0.01],
    ['res',       'Чёткость',       0.5, 2, 0.25],
  ]],
];

const MATERIALS = [
  ['text',   'Текст',    [['shadow', 'тень'], ['none', 'нет']]],
  ['plate',  'Плашки',   [['dark', 'тёмные'], ['glass', 'стекло'], ['none', 'нет']]],
  ['button', 'Кнопки',   [['dark', 'тёмные'], ['glass', 'стекло'], ['none', 'нет']]],
  ['tag',    'Теги',     [['glass', 'стекло'], ['none', 'нет']]],
  ['image',  'Картинки', [['shadow', 'тень'], ['none', 'нет']]],
];

const LEGACY_GLASS = {
  bevel: 24, glassH: 20, ior: 1.5, disp: 0.4, caustic: 1, causticSoft: 2, absorb: 0.1, tone: 0.08, rimWidth: 4, rim: 1, rimShade: 0.4, rimAmb: 0.6, frost: 6, lens: 1, lensRefr: 12, lensEnv: 0.65, reflect: 0.8, envDark: 0.8, irid: 0,
};
const CLEAR_GLASS = {
  ...LEGACY_GLASS, glassH: 16, disp: 0.22, causticSoft: 1.5, absorb: 0.04,
  tone: 0, rimWidth: 2, rimShade: 0.3, rimAmb: 0.9, frost: 0,
  lensRefr: 18, lensEnv: 1, reflect: 1, envDark: 1,
};

const DEFAULTS = {
  count: 7, width: 0.06, len: 0.22, spread: 2.2, softness: 0.35, glow: 0.35, angle: 20,
  scatter: 1.6, variety: 0.4, curve: 0.1, warp: 0.05, intensity: 1.4, sat: 1.3,
  sway: 0.12, speed: 0.6, parallax: 0.15,
  dim: 0.05, colorAmt: 0.9, addGain: 0.1,
  lightTilt: 27, uiH: 10, linkDir: true, shadowDir: 60, shadowStr: 0.9, shadowDark: 0.25, shadowAmb: 0.12, shadowSoft: 2, textShadow: 0.9,
  ...CLEAR_GLASS,
  fxGain: 0.7, res: 1,
  wall: '#ffffff', seed: 1,
  mat: { text: 'shadow', plate: 'dark', button: 'glass', tag: 'glass', image: 'shadow' },
  profile: 0, rimPow: 4,
};

if (STUDIO) Object.assign(DEFAULTS, { count: 3, scatter: 0.6, len: 0.3, width: 0.09, sat: 0.65, intensity: 0.8, colorAmt: 0.65, addGain: 0.08, dim: 0.06, spread: 1.5, softness: 0.75, glow: 0.7, sway: 0, speed: 0, warp: 0, parallax: 0, wall: '#e9e6e0', merge: 24, rimWidth: 4, rimPow: 2, rimAmb: 0.9, shadowDark: 0.1, shadowAmb: 0.06, reflect: 0.5, envDark: 0.3, mat: { ...DEFAULTS.mat, plate: 'glass' },
  glassMats: {
    glass: { tint: '#ffffff', tintAmt: 0, frost: 0, milk: 0, grain: 0, rim: 0.5, reflect: 0.5, refr: 18 },
    frost: { tint: '#ffffff', tintAmt: 0, frost: 12, milk: 0.35, grain: 0.25, rim: 0.3, reflect: 0.2, refr: 8 },
    dark: { tint: '#33342f', tintAmt: 0.85, frost: 4, milk: 0, grain: 0.1, rim: 0.8, reflect: 0.6, refr: 18 },
  } });
const STORE = STUDIO ? 'linza-studio' : 'linza-lab';
let state = structuredClone(DEFAULTS);
try {
  const saved = JSON.parse(localStorage.getItem(STORE)) || {};
  for (const k in DEFAULTS) if (k in saved) state[k] = k === 'mat' ? { ...DEFAULTS.mat, ...saved.mat } : saved[k];
  if (Object.entries(LEGACY_GLASS).every(([k, v]) => saved[k] === v)) Object.assign(state, CLEAR_GLASS);
  // раньше вместо наклона была длина тени при высоте 10 px
  if (STUDIO && !saved.glassMats) Object.assign(state, { rimWidth: DEFAULTS.rimWidth, rimAmb: DEFAULTS.rimAmb });
  if ('shadowLen' in saved && !('lightTilt' in saved)) state.lightTilt = +(Math.atan(saved.shadowLen / 10) * 180 / Math.PI).toFixed(1);
} catch {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} invalidate(); };

// ---------- WebGL ----------
const glc = document.createElement('canvas');
const gl = glc.getContext('webgl2', { antialias: false, premultipliedAlpha: false, depth: false });
gl.getExtension('EXT_color_buffer_float');
const bgCtx = document.getElementById('bg').getContext('2d', { alpha: false });
const fxCtx = document.getElementById('fx').getContext('2d', { alpha: false });
const glassCtx = document.getElementById('glass').getContext('2d');
const MAX_TEXTURE_SIZE = gl.getParameter(gl.MAX_TEXTURE_SIZE);

const VS = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0, 1); }`;

// проход 1: зайчики, в низком разрешении — свет мягкий
const LIGHT_FS = `#version 300 es
precision highp float;
uniform vec2 size, view;
uniform float scrollY, time, seed;
uniform float count, width, spread, softness, glow, angle, curve, warp, len, scatter, variety, intensity, sat;
uniform float sway, speed, parallax, cursorOn;
uniform vec2 cursor;
out vec4 o;

#define SAMPLES 24
#define MAX_BEAMS 10

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 hash4(float n) { return fract(sin(vec4(n, n + 1.3, n + 2.7, n + 4.1)) * vec4(43758.55, 22578.15, 19642.35, 47853.75)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }

vec3 bump3y(vec3 x, vec3 y0) { return clamp(1.0 - x * x - y0, 0.0, 1.0); }
vec3 spectrum(float t) {
  return bump3y(vec3(3.54585104, 2.93225262, 2.41593945) * (t - vec3(0.69549072, 0.49228336, 0.27699880)), vec3(0.02312639, 0.15225084, 0.52607955))
       + bump3y(vec3(3.90307140, 3.21182957, 3.96587128) * (t - vec3(0.11748627, 0.86755042, 0.66077860)), vec3(0.84897130, 0.88445281, 0.73949448));
}

vec3 NORM;

// один зайчик: полоса спектра вдоль оси a с центром p0
vec3 beam(vec2 uv, vec2 p0, float a, float w, vec2 seed2, float k) {
  vec2 dir = vec2(cos(a), sin(a)), nrm = vec2(-dir.y, dir.x);
  vec2 q = uv - p0;
  float along = dot(q, dir);
  float across = dot(q, nrm) + curve * along * along
               + warp * (fbm(vec2(along * 1.2 + seed2.x * 10.0, seed2.y * 10.0 + time * 0.06)) - 0.5);
  float am = len >= 4.99 ? 1.0 : exp(-pow(along / len, 2.0));
  float soft = softness * w + 0.0015, sg = w * 0.5 + soft;
  vec3 acc = vec3(0.0);
  for (int s = 0; s < SAMPLES; s++) {
    float t = float(s) / float(SAMPLES - 1);
    float x = abs(across - (t - 0.5) * spread * w);
    float sharp = 1.0 - smoothstep(w * 0.5 - soft, w * 0.5 + soft, x);
    acc += spectrum(t) * mix(sharp, exp(-x * x / (2.0 * sg * sg)), glow);
  }
  return k * am * acc / NORM;
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size * view;
  vec2 uv = vec2(css.x - 0.5 * view.x, 0.5 * view.y - css.y) / view.y;
  uv.y += scrollY / view.y * parallax;
  float aspect = view.x / view.y;

  NORM = vec3(0.0);
  for (int s = 0; s < SAMPLES; s++) NORM += spectrum(float(s) / float(SAMPLES - 1));

  vec3 sum = vec3(0.0);
  for (int b = 0; b < MAX_BEAMS; b++) {
    if (float(b) >= count) break;
    vec4 h = hash4(float(b) * 17.0 + seed * 101.0);
    vec4 h2 = hash4(float(b) * 31.0 + seed * 53.0 + 7.0);

    // подвеска качается: маятник + порывы ветра
    float ph = time * speed * (0.6 + h2.w) + h.x * 6.2832;
    float gust = noise(vec2(time * speed * 0.35, float(b) * 3.7)) - 0.5;
    vec2 p0 = (h.xy - 0.5) * vec2(aspect, 1.0) * scatter;
    p0 += vec2(sin(ph * 0.7), cos(ph * 0.9)) * sway * 0.25 + gust * sway * 0.3;
    float a = radians(angle) + (h.z - 0.5) * variety * 1.5 + sway * (sin(ph) + gust);
    float w = width * mix(1.0, 0.3 + h.w * 1.4, variety);
    float k = mix(0.5, 1.0, h2.x) * (0.8 + 0.2 * sin(ph * 1.7));
    sum += beam(uv, p0, a, w, h2.yz, k);
  }
  // пробный зайчик под курсором
  if (cursorOn > 0.5) sum += beam(uv, cursor, radians(angle), width, vec2(0.3, 0.7), 1.0);

  float l = dot(sum, vec3(0.299, 0.587, 0.114));
  o = vec4(max(mix(vec3(l), sum, sat), 0.0) * intensity, 1.0);
}`;

const RAY_GLSL = `
float glassIOR(float channel) {
  return 1.0 + (ior - 1.0) * (1.0 + disp * 0.12 * (channel - 1.0));
}
float fresnel(float cosine, float eta) {
  float c = clamp(cosine, 0.0, 1.0);
  float sinT2 = eta * eta * (1.0 - c * c);
  if (sinT2 >= 1.0) return 1.0;
  float ct = sqrt(1.0 - sinT2);
  float rs = (eta * c - ct) / max(eta * c + ct, 1e-5);
  float rp = (c - eta * ct) / max(c + eta * ct, 1e-5);
  return (rs * rs + rp * rp) * 0.5;
}
vec2 glassRay(vec2 css, vec3 incident, vec3 normal, float h, float n, out float transmission) {
  vec3 inside = refract(incident, normal, 1.0 / n);
  vec3 outgoing = refract(inside, vec3(0, 0, -1), n);
  transmission = 0.0;
  if (inside.z <= 1e-4 || outgoing.z <= 1e-4) return css;
  transmission = (1.0 - fresnel(dot(-incident, normal), 1.0 / n))
               * (1.0 - fresnel(inside.z, n));
  return css + inside.xy / inside.z * h + outgoing.xy / outgoing.z * glassH;
}`;

const GLASS_GLSL = `
uniform vec4 glassRects[64];
uniform int glassCount;
uniform vec2 glassMat[64];
// верхний элемент под точкой: позже в DOM — выше; форма со скруглением, а не описанный прямоугольник
int glassPick(vec2 doc) {
  for (int i = min(glassCount, 64) - 1; i >= 0; i--) {
    vec4 r = glassRects[i];
    float rad = glassMat[i].y;
    vec2 d = abs(doc - r.xy) - r.zw + rad;
    if (length(max(d, vec2(0))) + min(max(d.x, d.y), 0.0) - rad <= 1.5) return i;
  }
  return -1;
}
vec2 maskUV(vec2 doc) { return (doc - maskOrigin) / docSize; }
float thick(vec2 doc) {
  float cap = clamp((texture(heightTex, maskUV(doc)).r - 0.5) / 0.45, 0.0, 1.0);
  if (cap <= 0.0) return 0.0;
  float body = 0.0;
  int picked = glassPick(doc);
  if (picked >= 0) {
    vec4 r = glassRects[picked];
    vec2 q = (doc - r.xy) / r.zw;
    body = min(r.z, r.w) * 0.28 * max(0.0, 1.0 - q.x * q.x) * max(0.0, 1.0 - q.y * q.y);
  }
  float convex = sqrt(max(0.0, 1.0 - (1.0 - cap) * (1.0 - cap)));
  float edgeShape = convex;
  if (profile > 1.5) edgeShape = mix(convex, 1.0 - convex, cap * cap * cap * (cap * (cap * 6.0 - 15.0) + 10.0));
  else if (profile > 0.5) edgeShape = pow(max(0.0, 1.0 - pow(1.0 - cap, 4.0)), 0.25);
  return (bevel * 0.65 + body * lens) * edgeShape;
}
vec2 glassGradient(vec2 doc) {
  const float e = 0.75;
  return vec2(thick(doc + vec2(e, 0)) - thick(doc - vec2(e, 0)),
              thick(doc + vec2(0, e)) - thick(doc - vec2(0, e))) / (2.0 * e);
}
${RAY_GLSL}`;

// студия: материал — слой. Стёкла одного материала сливаются в общую форму, верхний слой преломляет готовую картинку нижнего
const LAYER_FS = `#version 300 es
precision highp float;
uniform sampler2D prevTex, lightTex, sceneTex, textTex;
uniform vec2 view, bufSize, docSize, maskOrigin, toLight;
uniform vec3 wall;
uniform vec4 rects[64], tintMat, matB, matC;
uniform float radii[64];
uniform int rectCount;
uniform float mode, scrollY, merge, bevel, glassH, ior, disp, lens, profile;
uniform float rimWidth, rimShade, rimAmb, rimPow, lensEnv, envDark, envAngle;
uniform float dim, colorAmt, addGain, fxGain;
out vec4 o;

vec3 lightAt(vec2 css) { return texture(lightTex, vec2(css.x / view.x, 1.0 - css.y / view.y)).rgb; }
vec3 wallOf(vec3 L) {
  float lum = max(L.r, max(L.g, L.b));
  float lit = smoothstep(0.0, 0.6, lum);
  return mix(wall * (1.0 - dim), wall, lit) * mix(vec3(1.0), L / max(lum, 1e-3), min(colorAmt * lit, 1.0)) + L * addGain;
}
vec3 baseAt(vec2 css) {
  vec4 scene = texture(sceneTex, (css + vec2(0, scrollY) - maskOrigin) / docSize);
  vec3 light = lightAt(css);
  vec3 solid = scene.rgb + (scene.a - scene.rgb) * clamp(light * fxGain, 0.0, 1.0);
  return wallOf(light) * (1.0 - scene.a) + solid;
}

float field(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < rectCount; i++) {
    vec4 r = rects[i];
    vec2 q = abs(p - r.xy) - r.zw + radii[i];
    float e = length(max(q, vec2(0))) + min(max(q.x, q.y), 0.0) - radii[i];
    float h = merge > 0.0 ? max(merge - abs(d - e), 0.0) / merge : 0.0;
    d = min(d, e) - h * h * merge * 0.25;
  }
  return d;
}
float thickAt(vec2 p) {
  float d = field(p);
  if (d >= 0.0) return 0.0;
  float cap = clamp(-d / max(bevel * 0.35, 0.5), 0.0, 1.0);
  float convex = sqrt(max(0.0, 1.0 - (1.0 - cap) * (1.0 - cap)));
  float edgeShape = convex;
  if (profile > 1.5) edgeShape = mix(convex, 1.0 - convex, cap * cap * cap * (cap * (cap * 6.0 - 15.0) + 10.0));
  else if (profile > 0.5) edgeShape = pow(max(0.0, 1.0 - pow(1.0 - cap, 4.0)), 0.25);
  float body = 0.0;
  for (int i = 0; i < rectCount; i++) {
    vec4 r = rects[i];
    vec2 q = (p - r.xy) / r.zw;
    float b = min(r.z, r.w) * 0.28 * max(0.0, 1.0 - q.x * q.x) * max(0.0, 1.0 - q.y * q.y);
    body += b * b * b * b;
  }
  return (bevel * 0.65 + pow(body, 0.25) * lens) * edgeShape;
}
vec2 gradOf(vec2 p) {
  const float e = 0.75;
  return vec2(thickAt(p + vec2(e, 0)) - thickAt(p - vec2(e, 0)), thickAt(p + vec2(0, e)) - thickAt(p - vec2(0, e))) / (2.0 * e);
}
${RAY_GLSL}
float studio(vec2 d) {
  float cs = cos(envAngle), sn = sin(envAngle);
  vec2 q = vec2(d.x * cs + d.y * sn, -d.x * sn + d.y * cs);
  float base = 1.0 - envDark * 0.84 * smoothstep(0.6, 2.2, length(q));
  float key = (1.0 - smoothstep(0.06, 0.18, abs(q.x - 0.9))) * (1.0 - smoothstep(1.2, 1.9, abs(q.y)));
  float strip = (1.0 - smoothstep(0.025, 0.08, abs(q.x + q.y * 0.35 + 0.65))) * (1.0 - smoothstep(0.9, 1.6, abs(q.y)));
  return base + key * 2.2 + strip * 0.9;
}
vec3 behindAt(vec2 css, float blur) {
  vec2 uv = vec2(css.x / view.x, 1.0 - css.y / view.y);
  if (blur < 0.5) return texture(prevTex, uv).rgb;
  float lod = log2(max(1.0, blur * bufSize.x / view.x));
  vec2 s = vec2(blur * 0.6) / view;
  return (textureLod(prevTex, uv + s * vec2(1, 1), lod) + textureLod(prevTex, uv + s * vec2(-1, 1), lod)
        + textureLod(prevTex, uv + s * vec2(1, -1), lod) + textureLod(prevTex, uv + s * vec2(-1, -1), lod)).rgb * 0.25;
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, bufSize.y - gl_FragCoord.y) / bufSize * view;
  if (mode < 0.5) { o = vec4(baseAt(css), 0.0); return; }
  vec4 prev = texelFetch(prevTex, ivec2(gl_FragCoord.xy), 0);
  if (mode > 2.5) {
    vec4 label = texture(textTex, css / view);
    o = vec4(prev.rgb * (1.0 - label.a) + label.rgb, prev.a);
    return;
  }
  if (mode > 1.5) { o = prev; return; }
  float d = field(css);
  float aa = max(fwidth(d), 0.25);
  float cov = 1.0 - smoothstep(-aa, aa * 0.5, d);
  if (cov <= 0.0) { o = vec4(prev.rgb, 0.0); return; }
  float frost = matB.x, milk = matB.y, grain = matB.z, rim = matB.w;
  float gloss = matC.x, refr = matC.y, tone = matC.z, rimDark = matC.w;
  float frostAmt = clamp(frost / 12.0, 0.0, 1.0);
  vec3 L0 = lightAt(css);
  vec2 g = gradOf(css);
  vec3 normal = normalize(vec3(-g, -1.0));
  float h = thickAt(css);
  float steep = clamp(length(g), 0.0, 1.0);
  float contrast = clamp((ior - 1.0) * 2.0, 0.0, 1.0);
  vec3 reflected = vec3(0, 0, 1) - 2.0 * normal.z * normal;
  vec2 envDir = reflected.xy / max(abs(reflected.z), 0.15);
  vec3 glass;
  for (int c = 0; c < 3; c++) {
    float transmission;
    vec2 behind = glassRay(css, vec3(0, 0, 1), normal, h, glassIOR(float(c)), transmission);
    behind = css + (behind - css) * refr / 12.0;
    float background = behindAt(behind, frost)[c];
    float mirror = mix(wall[c], studio(envDir) * wall[c], lensEnv) + lightAt(css + envDir * 60.0)[c] * lensEnv;
    glass[c] = mix(background * exp(-tone * h / 12.0), mirror, (1.0 - transmission) * gloss * (1.0 - 0.7 * frostAmt));
  }
  glass = mix(glass, vec3(0.96) + L0 * 0.15, clamp(milk + frostAmt * 0.3, 0.0, 1.0) * 0.75);
  float through = dot(glass, vec3(0.299, 0.587, 0.114));
  glass = mix(glass, tintMat.rgb * (0.4 + 0.75 * through) + (glass - through) * 0.6, tintMat.a);
  glass += (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * grain * 0.14;
  glass += L0 * steep * 0.1 * contrast;
  vec2 outward = vec2(field(css + vec2(1, 0)) - field(css - vec2(1, 0)), field(css + vec2(0, 1)) - field(css - vec2(0, 1)));
  float edge = clamp(-d, 0.0, 1.0) * (1.0 - smoothstep(rimWidth * 0.4, rimWidth, -d));
  float facing = dot(normalize(outward + 1e-6), toLight);
  float l0 = max(L0.r, max(L0.g, L0.b));
  vec3 tint = mix(vec3(1.0), L0 / max(l0, 1e-3), min(l0, 1.0) * 0.6);
  float hl = rim * edge * (0.02 + 0.98 * pow(max(facing, 0.0), rimPow)) * mix(min(l0 * 2.0, 1.0), 1.0, rimAmb);
  glass = mix(glass, tint, clamp(hl, 0.0, 1.0));
  glass *= 1.0 - clamp((contrast * rimShade + rimDark) * edge * max(-facing, 0.0), 0.0, 1.0) * 0.6;
  vec4 label = texture(textTex, css / view);
  glass = glass * (1.0 - label.a) + label.rgb;
  o = vec4(mix(prev.rgb, glass, cov), cov);
}`;


// Геометрия переноса кешируется отдельно от цвета движущегося света.
const CAUSTIC_VS = `#version 300 es
precision highp float;
uniform sampler2D heightTex, sharp;
uniform vec2 docSize, maskOrigin, grid, tilt, origin, extent;
uniform float bevel, glassH, ior, disp, lens, profile, channelIndex;
out vec2 destination, src;
out float coverage, channel;
${GLASS_GLSL}
void main() {
  int stride = int(grid.x) + 1;
  vec2 g = vec2(float(gl_VertexID % stride), float(gl_VertexID / stride)) / grid;
  vec2 css = origin + g * extent;
  vec2 doc = css;
  float h = thick(doc), transmission;
  vec3 incident = normalize(vec3(tilt, 1.0));
  destination = glassRay(css, incident, normalize(vec3(-glassGradient(doc), -1.0)), h, glassIOR(channelIndex), transmission);
  src = css + tilt * (glassH + h);
  coverage = texture(sharp, maskUV(doc)).g * transmission;
  channel = channelIndex;
  gl_Position = vec4(0, 0, 0, 1);
}`;

const CAUSTIC_CACHED_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 destination;
layout(location=1) in vec2 source;
layout(location=2) in float cov;
layout(location=3) in float channelIndex;
uniform vec2 view;
uniform float scrollY;
out vec2 src;
out float coverage, channel;
void main() {
  vec2 position = destination - vec2(0, scrollY);
  src = source - vec2(0, scrollY); coverage = cov; channel = channelIndex;
  gl_Position = vec4(position.x / view.x * 2.0 - 1.0, 1.0 - position.y / view.y * 2.0, 0, 1);
}`;

const CAUSTIC_FS = `#version 300 es
precision highp float;
uniform sampler2D lightTex;
uniform vec2 view;
uniform float texScale;
in vec2 src;
in float coverage, channel;
out vec4 o;
void main() {
  vec2 a = dFdx(src), b = dFdy(src);
  float density = abs(a.x * b.y - a.y * b.x) * texScale * texScale;
  vec2 uv = vec2(src.x / view.x, 1.0 - src.y / view.y);
  vec3 light = texture(lightTex, uv).rgb;
  vec3 band = channel < 0.5 ? vec3(1, 0, 0) : channel < 1.5 ? vec3(0, 1, 0) : vec3(0, 0, 1);
  o = vec4(light * band * min(coverage * density, 12.0), 0.0);
}`;

// карта высоты стекла: форма, размытая гауссом в float — гладкие наклоны без ступенек
const BLUR_FS = `#version 300 es
precision highp float;
uniform sampler2D src;
uniform vec2 dir, size;
uniform float useG;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float s = 0.0, w = 0.0;
  for (int i = -16; i <= 16; i++) {
    float g = exp(-float(i * i) / 72.0);
    vec4 t = texture(src, uv + dir * float(i) / size);
    s += mix(t.r, t.g, useG) * g; w += g;
  }
  o = vec4(s / w, 0, 0, 1);
}`;

// проход 3: в полном разрешении. Слева — стена (под контентом), справа — блики (поверх)
const COMPOSE_FS = `#version 300 es
precision highp float;
uniform sampler2D lightTex, shade, sharp, causticTex, heightTex, sceneTex;
uniform vec2 halfRes, view, docSize, maskOrigin, shadowOff, tilt, toLight;
uniform float scrollY, glassH, caustic, causticSoft, absorb, fxGain, texScale;
uniform float rimWidth, rimShade, rimAmb, rimPow;
uniform float bevel, ior, disp, lens, profile, lensEnv, envDark, irid, envAngle, time, surfaceOnly;
uniform vec4 matA[3], matB[3], matC[3];
uniform float dim, colorAmt, addGain, shadowStr, shadowDark, shadowAmb, shadowSoft, textShadow;
uniform vec3 wall;
out vec4 o;

vec3 lightAt(vec2 css) { return texture(lightTex, vec2(css.x / view.x, 1.0 - css.y / view.y)).rgb; }
${GLASS_GLSL}
vec3 S(vec2 doc) { return texture(shade, maskUV(doc)).rgb; }
vec3 H(vec2 doc) { return texture(sharp, maskUV(doc)).rgb; }

vec3 wallOf(vec3 L) {
  float lum = max(L.r, max(L.g, L.b));
  float lit = smoothstep(0.0, 0.6, lum);
  return mix(wall * (1.0 - dim), wall, lit) * mix(vec3(1.0), L / max(lum, 1e-3), min(colorAmt * lit, 1.0)) + L * addGain;
}

vec3 backgroundAt(vec2 css, float blur) {
  vec4 scene = textureLod(sceneTex, maskUV(css + vec2(0, scrollY)), log2(max(1.0, blur * 1.5)));
  vec3 light = lightAt(css);
  vec3 solid = scene.rgb + (scene.a - scene.rgb) * clamp(light * fxGain, 0.0, 1.0);
  return wallOf(light) * (1.0 - scene.a) + solid;
}

// процедурная студия: d — куда смотрит луч (длина = насколько косо). Софтбокс со стороны света, второй слабее, тёмный «пол»
float studio(vec2 d) {
  float cs = cos(envAngle), sn = sin(envAngle);
  vec2 q = vec2(d.x * cs + d.y * sn, -d.x * sn + d.y * cs);
  float base = 1.0 - envDark * 0.84 * smoothstep(0.6, 2.2, length(q));
  float key = (1.0 - smoothstep(0.06, 0.18, abs(q.x - 0.9)))
            * (1.0 - smoothstep(1.2, 1.9, abs(q.y)));
  float strip = (1.0 - smoothstep(0.025, 0.08, abs(q.x + q.y * 0.35 + 0.65)))
              * (1.0 - smoothstep(0.9, 1.6, abs(q.y)));
  return base + key * 2.2 + strip * 0.9;
}

vec3 spectrumFilm(float t) {
  return clamp(vec3(abs(t * 6.0 - 3.0) - 1.0, 2.0 - abs(t * 6.0 - 2.0), 2.0 - abs(t * 6.0 - 4.0)), 0.0, 1.0);
}

vec3 glassAt(vec2 css, vec2 doc, vec3 hc, vec3 L0) {
  vec3 col = backgroundAt(css, 0.0);
  int picked = glassPick(doc);
  int mi = picked >= 0 ? int(glassMat[picked].x) : 0;
  vec4 tintMat = matA[mi];
  float frost = matB[mi].x, milk = matB[mi].y, grain = matB[mi].z, rim = matB[mi].w;
  float gloss = matC[mi].x, refr = matC[mi].y, tone = matC[mi].z, rimDark = matC[mi].w;
  float frostAmt = clamp(frost / 12.0, 0.0, 1.0);
  vec2 g = glassGradient(doc);
  vec3 normal = normalize(vec3(-g, -1.0));
  float h = thick(doc);
  float steep = clamp(length(g), 0.0, 1.0);
  float contrast = clamp((ior - 1.0) * 2.0, 0.0, 1.0);
  vec3 reflected = vec3(0, 0, 1) - 2.0 * normal.z * normal;
  vec2 envDir = reflected.xy / max(abs(reflected.z), 0.15);
  vec3 glass;
  for (int c = 0; c < 3; c++) {
    float transmission;
    vec2 behind = glassRay(css, vec3(0, 0, 1), normal, h, glassIOR(float(c)), transmission);
    behind = css + (behind - css) * refr / 12.0;
    float background = backgroundAt(behind, frost)[c];
    float mirror = mix(wall[c], studio(envDir) * wall[c], lensEnv)
                 + lightAt(css + envDir * 60.0)[c] * lensEnv;
    float F = 1.0 - transmission;
    glass[c] = mix(background * exp(-tone * h / 12.0), mirror, F * gloss * (1.0 - 0.7 * frostAmt));
  }
  // плёнка: перелив по толщине и наклону, сильнее у края
  vec3 film = spectrumFilm(fract(thick(doc) * 0.09 + dot(g, vec2(0.8, 0.5)) * 0.5 + time * 0.03));
  glass = mix(glass, glass * (0.55 + film * 0.9), irid * (0.3 + steep));
  // рассеяние: матовое стекло молочнеет и подхватывает свет
  glass = mix(glass, vec3(0.96) + L0 * 0.15, clamp(milk + frostAmt * 0.3, 0.0, 1.0) * 0.75);
  // тинт привязан к яркости того, что под стеклом, цвет света просвечивает
  float through = dot(glass, vec3(0.299, 0.587, 0.114));
  glass = mix(glass, tintMat.rgb * (0.4 + 0.75 * through) + (glass - through) * 0.6, tintMat.a);
  glass += (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * grain * 0.14;
  // зайчик, прошедший сквозь край, вспыхивает в толще
  glass += L0 * steep * 0.1 * contrast;
  col = mix(col, glass, hc.g * lens);
  vec2 grad = vec2(H(doc + vec2(1, 0)).b - H(doc - vec2(1, 0)).b, H(doc + vec2(0, 1)).b - H(doc - vec2(0, 1)).b);
  float aa = max(fwidth(hc.b), 0.01);
  float edge = smoothstep(0.48 - aa, 0.52 + aa, hc.b) * (1.0 - smoothstep(0.68, 0.86, hc.b));
  float facing = dot(-normalize(grad + 1e-6), toLight);
  float l0 = max(L0.r, max(L0.g, L0.b));
  vec3 tint = mix(vec3(1.0), L0 / max(l0, 1e-3), min(l0, 1.0) * 0.6);
  float hl = rim * edge * (0.02 + 0.98 * pow(max(facing, 0.0), rimPow)) * mix(min(l0 * 2.0, 1.0), 1.0, rimAmb);
  col = mix(col, tint, clamp(hl, 0.0, 1.0));
  col *= 1.0 - clamp((contrast * rimShade + rimDark) * edge * max(-facing, 0.0), 0.0, 1.0) * 0.6;
  return col;
}

vec3 floorAt(vec2 css, vec2 doc, vec3 L0) {
  vec3 m = S(doc - shadowOff);
  vec2 entry = doc - tilt * glassH;
  float gBlock = S(doc - tilt * (glassH + thick(entry))).b;
  float cr = (causticSoft + shadowSoft * 0.5) * 0.66;
  float lod = log2(max(1.0, cr * texScale * 3.0));
  vec3 caust = vec3(0.0);
  if (caustic > 0.0 && shadowStr > 0.0) {
    for (int i = 0; i < 4; i++) {
      vec2 offset = vec2(float(i % 2) * 2.0 - 1.0, float(i / 2) * 2.0 - 1.0) * cr * 0.75;
      vec2 samplePos = css + offset;
      caust += textureLod(causticTex, vec2(samplePos.x / view.x, 1.0 - samplePos.y / view.y), lod).rgb * 0.25;
    }
  }
  vec3 transmitted = mix(L0 * gBlock, caust, caustic) * (1.0 - absorb);
  vec3 L = L0 * (1.0 - gBlock * shadowStr) + transmitted * shadowStr;
  float occl = max(m.r * textShadow, m.g) * shadowStr;
  L *= 1.0 - occl;
  vec3 lost = clamp((L0 - L) / max(L0, vec3(0.25)), 0.0, 1.0);
  vec3 focused = max(L - L0, 0.0);
  float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0);
  float glassOcclusion = gBlock * shadowStr * (1.0 - (1.0 - absorb) * pow(1.0 - f0, 2.0));
  return (wallOf(L0) * (1.0 - lost * shadowDark) + focused * addGain)
       * (1.0 - max(occl, glassOcclusion) * shadowAmb);
}

void main() {
  bool fx = gl_FragCoord.x >= halfRes.x;
  vec2 fc = vec2(fx ? gl_FragCoord.x - halfRes.x : gl_FragCoord.x, gl_FragCoord.y);
  vec2 css = vec2(fc.x, halfRes.y - fc.y) / halfRes * view;
  vec2 doc = css + vec2(0.0, scrollY);
  vec3 hc = H(doc);
  if (surfaceOnly > 0.5) {
    o = hc.g > 0.0 ? vec4(glassAt(css, doc, hc, lightAt(css)), hc.g) : vec4(0);
  } else if (fx) {
    o = vec4(lightAt(css) * hc.r * (1.0 - hc.g) * fxGain, 1.0);
  } else {
    o = vec4(floorAt(css, doc, lightAt(css)), 1.0);
  }
}`;

function program(fs, vs = VS, varyings) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s);
    gl.attachShader(p, s);
  }
  if (varyings) gl.transformFeedbackVaryings(p, varyings, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p);
  const u = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}
const lightProg = program(LIGHT_FS);
const composeProg = program(COMPOSE_FS);
const layerProg = STUDIO ? program(LAYER_FS) : null;
const causticGeometryProg = program('#version 300 es\nprecision highp float; out vec4 o; void main() { o = vec4(0); }', CAUSTIC_VS, ['destination', 'src', 'coverage', 'channel']);
const causticProg = program(CAUSTIC_FS, CAUSTIC_CACHED_VS);
const blurProg = program(BLUR_FS);
const emptyVao = gl.createVertexArray();
const causticVao = gl.createVertexArray(), causticBuffer = gl.createBuffer(), causticIndexBuffer = gl.createBuffer();
const causticFeedback = gl.createTransformFeedback();
gl.bindVertexArray(causticVao);
gl.bindBuffer(gl.ARRAY_BUFFER, causticBuffer);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, causticIndexBuffer);
for (const [index, size, offset] of [[0, 2, 0], [1, 2, 8], [2, 1, 16], [3, 1, 20]]) {
  gl.enableVertexAttribArray(index);
  gl.vertexAttribPointer(index, size, gl.FLOAT, false, 24, offset);
}
gl.bindVertexArray(emptyVao);

function texture() {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
const shadeTex = texture(), sharpTex = texture(), lightTex = texture(), causticTex = texture();
const heightTex = texture(), heightTmp = texture(), sceneTex = texture(), heightFb = gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D, causticTex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.bindTexture(gl.TEXTURE_2D, sceneTex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
const lightFb = gl.createFramebuffer(), causticFb = gl.createFramebuffer();

// ---------- карта сцены ----------
// shade: R — текст (размыт по тени), G — непрозрачное (размыто по тени), B — стекло (размыто по фаске)
// sharp: R — непрозрачное, G — стекло. Всё в координатах документа, 1 px = 1 css px.
let docSize = [1, 1], maskOrigin = [0, 0], maskPadding = 256, maskVersion = 0;
function layer(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  return [c, ctx];
}

function drawShape(ctx, el) {
  const shape = el.matches('img') ? el : el.querySelector('[data-shape]');
  const r = (shape || el).getBoundingClientRect();
  const x = r.left + scrollX, y = r.top + scrollY;
  if (shape) { ctx.drawImage(shape, x, y, r.width, r.height); return; }
  const rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, r.width, r.height, rad);
  ctx.fill();
}

const matOf = el => el.dataset.mat || state.mat[el.dataset.m];
const GLASS_MATS = STUDIO ? ['glass', 'frost', 'dark'] : ['glass'];
const isGlass = el => GLASS_MATS.includes(matOf(el));

function drawText(ctx, backdrop = false, only = null) {
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!n.nodeValue.trim() || p.closest('#panel, #toggle, .editor-ui, script, style')) return NodeFilter.FILTER_REJECT;
      const g = p.closest('[data-m]');
      const glass = p.closest('[data-glass]');
      if (only) return g && only(g) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      if (backdrop) return glass && backdrop !== 'all' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      return g && !isGlass(g) && matOf(g) !== 'shadow' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  ctx.textBaseline = 'alphabetic';
  for (let node; (node = walker.nextNode());) {
    const parentRect = node.parentElement.getBoundingClientRect();
    if (parentRect.bottom + scrollY < maskOrigin[1] || parentRect.top + scrollY > maskOrigin[1] + docSize[1]) continue;
    const cs = getComputedStyle(node.parentElement);
    if (backdrop) ctx.fillStyle = cs.color;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const upper = cs.textTransform === 'uppercase';
    const fm = ctx.measureText('Hg');
    const asc = fm.fontBoundingBoxAscent, desc = fm.fontBoundingBoxDescent;
    ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    for (const m of node.nodeValue.matchAll(/[^\s-]+-?/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const r = range.getClientRects()[0];
      if (!r) continue;
      const base = r.top + (r.height - asc - desc) / 2 + asc;
      ctx.fillText(upper ? m[0].toUpperCase() : m[0], r.left + scrollX, base + scrollY);
    }
  }
}

function upload(tex, canvas) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
}

function combine(w, h, parts) {
  const [out, ctx] = layer(w, h);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  for (const [src, color, blur] of parts) {
    const [tint, tctx] = layer(w, h);
    tctx.filter = blur > 0 ? `blur(${blur}px)` : 'none';
    tctx.drawImage(src, 0, 0);
    tctx.filter = 'none';
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = color;
    tctx.fillRect(0, 0, w, h);
    ctx.drawImage(tint, 0, 0);
  }
  return out;
}

let glassEls = [], glassRects = new Float32Array(0), glassMatIndex = new Float32Array(0), documentHeight = 0;

function requiredPadding() {
  const slope = Math.tan(state.lightTilt * Math.PI / 180);
  return Math.ceil(Math.max(256, (state.glassH + state.bevel * 0.5) * slope + (STUDIO ? Math.max(...GLASS_MATS.map(n => state.glassMats[n].refr)) : state.lensRefr) * 3 + state.shadowSoft * 3));
}

function buildMask() {
  glassEls = [];
  const de = document.documentElement;
  documentHeight = de.scrollHeight;
  maskPadding = requiredPadding();
  const w = de.clientWidth;
  const h = Math.min(documentHeight, Math.ceil(innerHeight + maskPadding * 2), MAX_TEXTURE_SIZE);
  maskOrigin = [0, Math.floor(Math.max(0, Math.min(scrollY - maskPadding, documentHeight - h)))];
  docSize = [w, h];
  const [text, tctx] = layer(w, h), [solid, sctx] = layer(w, h), [glass, gctx] = layer(w, h);
  const [scene, sceneCtx] = layer(w, h);
  for (const ctx of [tctx, sctx, gctx, sceneCtx]) ctx.translate(-maskOrigin[0], -maskOrigin[1]);

  for (const el of document.querySelectorAll('[data-m]')) {
    const mat = matOf(el);
    const shape = el.matches('img') ? el : el.querySelector('[data-shape]') || el;
    const r = shape.getBoundingClientRect();
    if (isGlass(el)) glassEls.push({ x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height, mat: GLASS_MATS.indexOf(mat), radius: Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2) });
    if (r.bottom + scrollY < maskOrigin[1] || r.top + scrollY > maskOrigin[1] + h) continue;
    if (mat !== 'none' && el.dataset.m !== 'text') drawShape(isGlass(el) ? gctx : sctx, el);
  }
  if (STUDIO) orderLayers();
  for (const el of document.querySelectorAll('[data-m], img')) {
    if (el.closest('[data-glass]')) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom + scrollY < maskOrigin[1] || r.top + scrollY > maskOrigin[1] + h) continue;
    sceneCtx.fillStyle = getComputedStyle(el).backgroundColor;
    drawShape(sceneCtx, el);
  }
  drawText(sceneCtx, true, STUDIO ? el => el.dataset.slot === '0' : null);
  if (STUDIO || state.mat.text === 'shadow') drawText(tctx);

  const visibleGlass = glassEls.filter(r => r.y + r.height >= maskOrigin[1] && r.y <= maskOrigin[1] + h).slice(0, 64);
  glassRects = new Float32Array(visibleGlass.flatMap(r => [r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2]));
  glassMatIndex = new Float32Array(visibleGlass.flatMap(r => [r.mat, r.radius]));

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  upload(sceneTex, scene);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  upload(shadeTex, combine(w, h, [[text, '#f00', state.shadowSoft], [solid, '#0f0', state.shadowSoft], [glass, '#00f', state.shadowSoft]]));
  upload(sharpTex, combine(w, h, [[solid, '#f00', 0], [glass, '#0f0', 0], [glass, '#00f', state.rimWidth / 2]]));
  buildHeight();
  if (STUDIO) uploadLayerText();
  maskVersion++;
  invalidate();
}

// слои студии. Порядок — порядок элементов: материал стоит там, где его верхний элемент, остальное ложится между материалами
const layerTargets = [], layerText = GLASS_MATS.map(() => null), slotText = [];
const glassLayers = STUDIO ? ['glass', 'glass1', 'glass2'].map(id => document.getElementById(id).getContext('2d')) : [];
let layerTargetSize = '', layerOrder = [], slotUsed = [];
function orderLayers() {
  const items = [...document.querySelectorAll('[data-m]')];
  layerOrder = GLASS_MATS.map((name, mat) => ({ name, mat, top: items.findLastIndex(el => matOf(el) === name) }))
    .filter(g => g.top >= 0).sort((a, b) => a.top - b.top);
  items.forEach((el, i) => {
    if (isGlass(el)) {
      delete el.dataset.slot;
      el.style.zIndex = 3 + 2 * layerOrder.findIndex(g => g.name === matOf(el));
    } else {
      const slot = layerOrder.filter(g => g.top < i).length;
      el.dataset.slot = slot;
      el.style.zIndex = 2 + 2 * slot;
    }
  });
  slotUsed = layerOrder.map((g, s) => items.some(el => el.dataset.slot === String(s)));
}
function layerTarget(i) {
  if (!layerTargets[i]) layerTargets[i] = { tex: gl.createTexture(), fb: gl.createFramebuffer() };
  return layerTargets[i];
}
function sizeLayerTargets() {
  const key = `${GW}x${GH}`;
  if (key === layerTargetSize) return;
  layerTargetSize = key;
  for (let i = 0; i < GLASS_MATS.length * 2 + 1; i++) {
    const { tex, fb } = layerTarget(i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function uploadLayerText() {
  const scale = GW / innerWidth;
  const drawn = only => {
    const [canvas, ctx] = layer(GW, GH);
    ctx.scale(scale, scale);
    drawText(ctx, true, only);
    return canvas;
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  GLASS_MATS.forEach((name, i) => {
    layerText[i] ||= texture();
    upload(layerText[i], drawn(el => isGlass(el) && matOf(el) === name));
  });
  slotUsed.forEach((used, s) => {
    if (!s || !used) return;
    slotText[s] ||= texture();
    upload(slotText[s], drawn(el => el.dataset.slot === String(s)));
  });
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
}
function renderLayers(common, toLight, envAngle) {
  glassLayers.forEach((ctx, i) => {
    ctx.canvas.style.display = i < layerOrder.length ? '' : 'none';
    ctx.canvas.style.zIndex = 3 + 2 * i;
  });
  if (!layerOrder.length) return;
  sizeLayerTargets();
  const u = layerProg.u;
  gl.useProgram(layerProg.p);
  gl.viewport(0, 0, GW, GH);
  setUniforms(u, { ...common, bufSize: [GW, GH], docSize, maskOrigin, toLight, envAngle, wall: hex(state.wall) });
  const bindAt = (unit, tex, name) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u[name], unit); };
  const mips = i => { bindAt(0, layerTarget(i).tex, 'prevTex'); gl.generateMipmap(gl.TEXTURE_2D); };
  bindAt(0, null, 'prevTex');
  bindAt(1, lightTex, 'lightTex');
  bindAt(2, sceneTex, 'sceneTex');
  bindAt(3, null, 'textTex');
  gl.bindFramebuffer(gl.FRAMEBUFFER, layerTarget(0).fb);
  gl.uniform1f(u.mode, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  mips(0);
  let prev = 0;
  layerOrder.forEach((group, n) => {
    const m = state.glassMats[group.name], els = glassEls.filter(r => r.mat === group.mat).slice(0, 64), to = prev + 1;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, layerTarget(prev).fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, layerTarget(to).fb);
    gl.blitFramebuffer(0, 0, GW, GH, 0, 0, GW, GH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, layerTarget(to).fb);
    gl.colorMask(false, false, false, true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.colorMask(true, true, true, true);
    gl.uniform1f(u.mode, 1);
    gl.uniform1i(u.rectCount, els.length);
    gl.uniform4fv(u['rects[0]'], els.flatMap(r => [r.x + r.width / 2, r.y - scrollY + r.height / 2, r.width / 2, r.height / 2]));
    gl.uniform1fv(u['radii[0]'], els.map(r => r.radius));
    gl.uniform4fv(u.tintMat, [...hex(m.tint), m.tintAmt]);
    gl.uniform4fv(u.matB, [m.frost, m.milk, m.grain, m.rim]);
    gl.uniform4fv(u.matC, [m.reflect, m.refr, state.tone, m.rim * 0.5]);
    bindAt(3, layerText[group.mat], 'textTex');
    bindAt(0, layerTarget(prev).tex, 'prevTex');
    const scale = GW / innerWidth, pad = state.merge + 2;
    const x0 = Math.min(...els.map(r => r.x)) - pad, x1 = Math.max(...els.map(r => r.x + r.width)) + pad;
    const y0 = Math.min(...els.map(r => r.y - scrollY)) - pad, y1 = Math.max(...els.map(r => r.y - scrollY + r.height)) + pad;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(x0 * scale), Math.floor(GH - y1 * scale), Math.ceil((x1 - x0) * scale), Math.ceil((y1 - y0) * scale));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    prev = to;
    // этот слой — на свой холст
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    bindAt(0, layerTarget(prev).tex, 'prevTex');
    gl.uniform1f(u.mode, 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const ctx = glassLayers[n];
    if (ctx.canvas.width !== GW || ctx.canvas.height !== GH) { ctx.canvas.width = GW; ctx.canvas.height = GH; }
    ctx.clearRect(0, 0, GW, GH);
    ctx.drawImage(glc, 0, glc.height - GH, GW, GH, 0, 0, GW, GH);
    // текст между этим слоем и следующим попадает в то, что следующий преломляет
    if (n + 1 < layerOrder.length && slotUsed[n + 1]) {
      bindAt(3, slotText[n + 1], 'textTex');
      gl.bindFramebuffer(gl.FRAMEBUFFER, layerTarget(prev + 1).fb);
      gl.uniform1f(u.mode, 3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      prev += 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    mips(prev);
  });
}

function maskNeedsUpdate() {
  return requiredPadding() > maskPadding || document.documentElement.scrollHeight !== documentHeight
    || (maskOrigin[1] > 0 && scrollY < maskOrigin[1] + maskPadding * 0.5)
    || (maskOrigin[1] + docSize[1] < documentHeight && scrollY + innerHeight > maskOrigin[1] + docSize[1] - maskPadding * 0.5);
}

// Размытие видимой области: σ = скругление / 5, 33 отсчёта покрывают ±2.7σ.
const HEIGHT_RES = 1;
function buildHeight() {
  const w = Math.ceil(docSize[0] * HEIGHT_RES), h = Math.ceil(docSize[1] * HEIGHT_RES);
  for (const t of [heightTex, heightTmp]) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.HALF_FLOAT, null);
  }
  // два одинаковых прохода (σ/√2 каждый): второй гасит рябь от редких отсчётов первого
  const step = Math.max(0.25, state.bevel * 0.2 * HEIGHT_RES / 6 / Math.SQRT2);
  gl.useProgram(blurProg.p);
  gl.viewport(0, 0, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, heightFb);
  for (const [src, dst, dir, useG] of [
    [sharpTex, heightTmp, [step, 0], 1], [heightTmp, heightTex, [0, step], 0],
    [heightTex, heightTmp, [step, 0], 0], [heightTmp, heightTex, [0, step], 0],
  ]) {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dst, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.uniform1i(blurProg.u.src, 0);
    gl.uniform2fv(blurProg.u.dir, dir);
    gl.uniform1f(blurProg.u.useG, useG);
    gl.uniform2f(blurProg.u.size, w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

// ---------- кадр ----------
const LIGHT_RES = 0.35, CAUSTIC_RES = 1, CELL = 2;
let W = 0, H = 0, GW = 0, GH = 0, LW = 0, LH = 0, CW = 0, CH = 0;
function resize() {
  const scale = Math.min(state.res, MAX_TEXTURE_SIZE / (innerWidth * 2), MAX_TEXTURE_SIZE / innerHeight);
  W = Math.ceil(innerWidth * scale);
  H = Math.ceil(innerHeight * scale);
  LW = Math.ceil(innerWidth * LIGHT_RES);
  LH = Math.ceil(innerHeight * LIGHT_RES);
  const glassScale = Math.min(scale * Math.min(devicePixelRatio, 2), 2, MAX_TEXTURE_SIZE / innerWidth, MAX_TEXTURE_SIZE / innerHeight);
  GW = Math.ceil(innerWidth * glassScale); GH = Math.ceil(innerHeight * glassScale);
  glc.width = Math.max(W * 2, GW); glc.height = Math.max(H, GH);
  for (const ctx of [bgCtx, fxCtx]) { ctx.canvas.width = W; ctx.canvas.height = H; }
  glassCtx.canvas.width = GW; glassCtx.canvas.height = GH;
  CW = Math.ceil(innerWidth * CAUSTIC_RES);
  CH = Math.ceil(innerHeight * CAUSTIC_RES);
  for (const [tex, fb, w, h] of [[lightTex, lightFb, LW, LH], [causticTex, causticFb, CW, CH]]) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  }
  geometryKey = lightKey = causticKey = '';
  invalidate();
}

function bindTextures(prog, list) {
  list.forEach(([t, name], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(prog.u[name], i);
  });
}

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

function setUniforms(u, extra) {
  for (const k in u) if (typeof state[k] === 'number') gl.uniform1f(u[k], state[k]);
  for (const [k, v] of Object.entries(extra)) {
    if (!u[k]) continue;
    if (typeof v === 'number') gl.uniform1f(u[k], v);
    else if (v.length === 2) gl.uniform2fv(u[k], v);
    else gl.uniform3fv(u[k], v);
  }
}

function setGlassBounds(prog) {
  gl.uniform1i(prog.u.glassCount, glassRects.length / 4);
  if (glassRects.length) gl.uniform4fv(prog.u['glassRects[0]'], glassRects);
  if (glassRects.length) gl.uniform2fv(prog.u['glassMat[0]'], glassMatIndex);
  if (!prog.u['matA[0]']) return;
  const mats = STUDIO ? GLASS_MATS.map(n => state.glassMats[n])
    : [{ tint: '#ffffff', tintAmt: 0, frost: state.frost, milk: 0, grain: 0, rim: state.rim, reflect: state.reflect, refr: state.lensRefr }];
  gl.uniform4fv(prog.u['matA[0]'], mats.flatMap(m => [...hex(m.tint), m.tintAmt]));
  gl.uniform4fv(prog.u['matB[0]'], mats.flatMap(m => [m.frost, m.milk, m.grain, m.rim]));
  gl.uniform4fv(prog.u['matC[0]'], mats.flatMap(m => [m.reflect, m.refr, state.tone, STUDIO ? m.rim * 0.5 : 0]));
}

// инструменты настройки — не сохраняются
const tools = { paused: false, cursor: false };
let clock = 0, lastNow = 0, mouse = null;
let dirty = true, sceneReady = false, frameRequest = 0;
let geometryKey = '', lightKey = '', causticKey = '', causticVertices = 0, causticIndices = 0, causticCapacity = 0;

function invalidate() {
  dirty = true;
  if (sceneReady && !frameRequest) frameRequest = requestAnimationFrame(frame);
}
addEventListener('pointermove', e => {
  mouse = [e.clientX, e.clientY];
  if (tools.cursor) invalidate();
});
document.documentElement.addEventListener('pointerleave', () => { mouse = null; if (tools.cursor) invalidate(); });
addEventListener('scroll', invalidate, { passive: true });

// направление света: вдоль оси зайчиков (вниз, свет сверху) или своё
function lightDir() {
  if (!state.linkDir) return state.shadowDir * Math.PI / 180;
  let a = -state.angle * Math.PI / 180;
  if (Math.sin(a) < 0) a += Math.PI;
  return a;
}

function buildCausticGeometry(common, tilt) {
  const visible = glassEls.map(r => {
    const top = Math.max(r.y, maskOrigin[1]), bottom = Math.min(r.y + r.height, maskOrigin[1] + docSize[1]);
    return { ...r, y: top, height: bottom - top };
  }).filter(r => r.height > 0).map(r => ({ ...r, grid: [Math.ceil(r.width / CELL), Math.ceil(r.height / CELL)] }));
  causticVertices = visible.reduce((sum, r) => sum + (r.grid[0] + 1) * (r.grid[1] + 1) * 3, 0);
  causticIndices = visible.reduce((sum, r) => sum + r.grid[0] * r.grid[1] * 18, 0);
  if (!causticVertices) return;
  const indices = new Uint32Array(causticIndices);
  let offset = 0, base = 0;
  for (const { grid: [cols, rows] } of visible) {
    for (let c = 0; c < 3; c++) {
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const a = base + y * (cols + 1) + x, b = a + 1, d = a + cols + 1;
        indices[offset++] = a; indices[offset++] = b; indices[offset++] = d;
        indices[offset++] = b; indices[offset++] = d + 1; indices[offset++] = d;
      }
      base += (cols + 1) * (rows + 1);
    }
  }
  gl.bindVertexArray(causticVao);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, causticIndexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.bindVertexArray(emptyVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, causticBuffer);
  if (causticVertices > causticCapacity) {
    causticCapacity = causticVertices;
    gl.bufferData(gl.ARRAY_BUFFER, causticCapacity * 24, gl.DYNAMIC_COPY);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  gl.useProgram(causticGeometryProg.p);
  setUniforms(causticGeometryProg.u, { ...common, docSize, maskOrigin, tilt });
  setGlassBounds(causticGeometryProg);
  bindTextures(causticGeometryProg, [[heightTex, 'heightTex'], [sharpTex, 'sharp']]);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, causticFeedback);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, causticBuffer);
  gl.enable(gl.RASTERIZER_DISCARD);
  gl.beginTransformFeedback(gl.POINTS);
  for (const r of visible) {
    const grid = r.grid;
    gl.uniform2f(causticGeometryProg.u.origin, r.x, r.y);
    gl.uniform2f(causticGeometryProg.u.extent, r.width, r.height);
    gl.uniform2fv(causticGeometryProg.u.grid, grid);
    for (let c = 0; c < 3; c++) {
      gl.uniform1f(causticGeometryProg.u.channelIndex, c);
      gl.drawArrays(gl.POINTS, 0, (grid[0] + 1) * (grid[1] + 1));
    }
  }
  gl.endTransformFeedback();
  gl.disable(gl.RASTERIZER_DISCARD);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
}

function frame(now) {
  frameRequest = 0;
  const animated = !tools.paused && (state.speed > 0 || state.warp > 0 || state.irid > 0);
  if (!dirty && !animated) return;
  if (!tools.paused && lastNow) clock += Math.min(now - lastNow, 100);
  lastNow = now;
  if (maskNeedsUpdate()) buildMask();
  const common = { view: [innerWidth, innerHeight], scrollY, time: clock / 1000 };
  const lightCommon = { ...common, time: state.speed > 0 || state.warp > 0 ? common.time : 0 };
  const point = tools.cursor ? mouse : null;
  const cursorOn = point ? 1 : 0;
  const cursor = point ? [(point[0] - innerWidth / 2) / innerHeight, (innerHeight / 2 - point[1] + scrollY * state.parallax) / innerHeight] : [0, 0];
  const nextLightKey = JSON.stringify([LW, LH, lightCommon, cursorOn, cursorOn ? cursor : null, ...Object.keys(lightProg.u).map(k => state[k])]);
  if (nextLightKey !== lightKey) {
    gl.bindVertexArray(emptyVao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, lightFb);
    gl.viewport(0, 0, LW, LH);
    gl.useProgram(lightProg.p);
    setUniforms(lightProg.u, { ...lightCommon, size: [LW, LH], cursorOn, cursor });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    lightKey = nextLightKey;
  }

  const sd = lightDir();
  const slope = Math.tan(state.lightTilt * Math.PI / 180);
  const tilt = [Math.cos(sd) * slope, Math.sin(sd) * slope];
  const shadowOff = tilt.map(v => v * state.uiH);
  const causticOn = state.caustic > 0 && state.shadowStr > 0 && glassEls.length > 0;
  const nextGeometryKey = JSON.stringify([maskVersion, tilt, state.glassH, state.bevel, state.ior, state.disp, state.lens, state.profile]);
  if (causticOn && nextGeometryKey !== geometryKey) {
    buildCausticGeometry(common, tilt);
    geometryKey = nextGeometryKey;
  }
  const nextCausticKey = JSON.stringify(causticOn ? [lightKey, geometryKey] : [false]);
  if (nextCausticKey !== causticKey) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, causticFb);
    gl.viewport(0, 0, CW, CH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (causticOn && causticVertices) {
      gl.useProgram(causticProg.p);
      setUniforms(causticProg.u, { ...common, texScale: CAUSTIC_RES });
      bindTextures(causticProg, [[lightTex, 'lightTex']]);
      gl.bindVertexArray(causticVao);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawElements(gl.TRIANGLES, causticIndices, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
    }
    gl.bindTexture(gl.TEXTURE_2D, causticTex);
    gl.generateMipmap(gl.TEXTURE_2D);
    causticKey = nextCausticKey;
  }

  gl.bindVertexArray(emptyVao);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const fxOn = state.fxGain > 0;
  gl.viewport(0, 0, fxOn ? W * 2 : W, H);
  gl.useProgram(composeProg.p);
  const toLight = [-Math.cos(sd), -Math.sin(sd)];
  const envAngle = Math.atan2(toLight[1], toLight[0]);
  setUniforms(composeProg.u, { ...common, halfRes: [W, H], docSize, maskOrigin, shadowOff, tilt, toLight, envAngle, wall: hex(state.wall), texScale: CAUSTIC_RES, surfaceOnly: 0, caustic: causticOn ? state.caustic : 0 });
  setGlassBounds(composeProg);
  bindTextures(composeProg, [[lightTex, 'lightTex'], [shadeTex, 'shade'], [sharpTex, 'sharp'], [causticTex, 'causticTex'], [heightTex, 'heightTex'], [sceneTex, 'sceneTex']]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  bgCtx.drawImage(glc, 0, glc.height - H, W, H, 0, 0, W, H);
  fxCtx.canvas.style.display = fxOn ? '' : 'none';
  if (fxOn) fxCtx.drawImage(glc, W, glc.height - H, W, H, 0, 0, W, H);

  const surfaceOn = !STUDIO && glassEls.some(r => r.y + r.height > scrollY && r.y < scrollY + innerHeight);
  if (STUDIO) renderLayers(common, toLight, envAngle);
  else glassCtx.canvas.style.display = surfaceOn ? '' : 'none';
  if (surfaceOn) {
    gl.viewport(0, 0, GW, GH);
    gl.uniform2f(composeProg.u.halfRes, GW, GH);
    gl.uniform1f(composeProg.u.surfaceOnly, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    glassCtx.clearRect(0, 0, GW, GH);
    glassCtx.drawImage(glc, 0, glc.height - GH, GW, GH, 0, 0, GW, GH);
  }
  dirty = false;
  if (animated && !frameRequest) frameRequest = requestAnimationFrame(frame);
}

// ---------- панель ----------
const panel = document.getElementById('panel');

function applyCss() {
  for (const [group] of MATERIALS) document.body.dataset[group] = state.mat[group];
  document.documentElement.style.background = state.wall;
  for (const el of document.querySelectorAll('[data-m]')) el.toggleAttribute('data-glass', isGlass(el));
}

function buildPanel() {
  panel.innerHTML = `
    <div class="btns"><button data-a="pause">Пауза (P)</button><button data-a="cursor">Зайчик за курсором (C)</button></div>
    <div class="btns"><button data-a="seed">Перемешать</button><button data-a="copy">Копировать</button><button data-a="reset">Сброс</button></div>
    <details open><summary>Материалы</summary><div id="mats"></div>
      <div class="row sel"><label>Стена</label><input type="color" id="wall"></div></details>`;
  const mats = panel.querySelector('#mats');
  for (const [group, label, opts] of MATERIALS) {
    const row = document.createElement('div');
    row.className = 'row sel';
    row.innerHTML = `<label>${label}</label><select>${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
    const sel = row.querySelector('select');
    sel.value = state.mat[group];
    sel.onchange = () => { state.mat[group] = sel.value; applyCss(); requestAnimationFrame(buildMask); save(); };
    mats.appendChild(row);
  }
  const wall = panel.querySelector('#wall');
  wall.value = state.wall;
  wall.oninput = () => { state.wall = wall.value; applyCss(); save(); };

  for (const [title, params, note] of SECTIONS) {
    const det = document.createElement('details');
    det.open = title === 'Свет';
    det.innerHTML = `<summary>${title}</summary>${note ? `<div class="note">${note}</div>` : ''}`;
    if (title === 'Стекло') det.insertAdjacentHTML('beforeend', '<div class="btns"><button data-a="clear">Сбросить настройки стекла</button></div>');
    for (const [k, label, min, max, step, rebuild] of params) {
      const row = document.createElement('div');
      if (min === 'bool') {
        row.className = 'row check';
        row.innerHTML = `<label><input type="checkbox"> ${label}</label>`;
        const box = row.querySelector('input');
        box.checked = state[k];
        box.onchange = () => { state[k] = box.checked; syncDisabled(); save(); };
        det.appendChild(row);
        continue;
      }
      row.className = 'row';
      row.dataset.k = k;
      row.innerHTML = `<label>${label}</label><output></output><input type="range" min="${min}" max="${max}" step="${step}">`;
      const input = row.querySelector('input'), out = row.querySelector('output');
      input.value = out.textContent = state[k];
      input.oninput = () => {
        state[k] = +input.value; out.textContent = input.value;
        if (k === 'res') resize();
        save();
      };
      if (rebuild) input.onchange = buildMask;
      det.appendChild(row);
    }
    panel.appendChild(det);
  }
  panel.insertAdjacentHTML('beforeend', '<div class="hint">H — спрятать панель</div>');
  syncDisabled();
  syncTools();
  panel.querySelector('[data-a=pause]').onclick = () => { tools.paused = !tools.paused; syncTools(); };
  panel.querySelector('[data-a=cursor]').onclick = () => { tools.cursor = !tools.cursor; syncTools(); };
  panel.querySelector('[data-a=clear]').onclick = () => {
    Object.assign(state, CLEAR_GLASS);
    for (const [k, value] of Object.entries(CLEAR_GLASS)) {
      const row = panel.querySelector(`[data-k=${k}]`);
      row.querySelector('input').value = value;
      row.querySelector('output').textContent = value;
    }
    buildMask(); save();
  };
  panel.querySelector('[data-a=seed]').onclick = () => { state.seed = Math.round(Math.random() * 1000) / 10; save(); };
  panel.querySelector('[data-a=copy]').onclick = e => {
    navigator.clipboard.writeText(JSON.stringify(state, null, 2));
    e.target.textContent = 'Скопировано';
    setTimeout(() => e.target.textContent = 'Копировать', 1200);
  };
  panel.querySelector('[data-a=reset]').onclick = () => {
    state = structuredClone(DEFAULTS);
    save(); buildPanel(); applyCss(); resize(); buildMask();
  };
}

function syncDisabled() {
  const row = panel.querySelector('[data-k=shadowDir]');
  if (row) row.classList.toggle('off', state.linkDir);
}
function syncTools() {
  panel.querySelector('[data-a=pause]').classList.toggle('on', tools.paused);
  panel.querySelector('[data-a=cursor]').classList.toggle('on', tools.cursor);
  const cursorButton = panel.querySelector('[data-a=cursor]');
  cursorButton.setAttribute('aria-pressed', String(tools.cursor));
  cursorButton.textContent = `Свет за курсором: ${tools.cursor ? 'вкл' : 'выкл'} (C)`;
  lastNow = 0;
  invalidate();
}

const togglePanel = () => panel.classList.toggle('hidden');
document.getElementById('toggle').onclick = togglePanel;
addEventListener('keydown', e => {
  if (STUDIO || e.target.closest('input, select, textarea')) return;
  if (e.code === 'KeyH') togglePanel();
  if (e.code === 'KeyP') { tools.paused = !tools.paused; syncTools(); }
  if (e.code === 'KeyC') { tools.cursor = !tools.cursor; syncTools(); }
});

let resizeTimer;
addEventListener('resize', () => {
  resize();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildMask, 150);
});

buildPanel();
applyCss();
resize();
Promise.all([document.fonts.ready, new Promise(r => addEventListener('load', r))]).then(() => {
  buildMask();
  sceneReady = true;
  invalidate();
});
