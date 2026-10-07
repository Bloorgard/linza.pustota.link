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
    ['lensEnv',   'Студия в толще', 0, 1, 0.01],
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

const DEFAULTS = {
  count: 7, width: 0.06, len: 0.22, spread: 2.2, softness: 0.35, glow: 0.35, angle: 20,
  scatter: 1.6, variety: 0.4, curve: 0.1, warp: 0.05, intensity: 1.4, sat: 1.3,
  sway: 0.12, speed: 0.6, parallax: 0.15,
  dim: 0.05, colorAmt: 0.9, addGain: 0.1,
  lightTilt: 27, uiH: 10, linkDir: true, shadowDir: 60, shadowStr: 0.9, shadowDark: 0.25, shadowAmb: 0.12, shadowSoft: 2, textShadow: 0.9,
  bevel: 24, glassH: 20, ior: 1.5, disp: 0.4, caustic: 1, causticSoft: 2, absorb: 0.1, tone: 0.08, rimWidth: 4, rim: 1, rimShade: 0.4, rimAmb: 0.6, frost: 6, lens: 1, lensRefr: 12, lensEnv: 0.65, reflect: 0.8, envDark: 0.8, irid: 0,
  fxGain: 0.7, res: 1,
  wall: '#ffffff', seed: 1,
  mat: { text: 'shadow', plate: 'dark', button: 'glass', tag: 'glass', image: 'shadow' },
};

const STORE = 'linza-lab';
let state = structuredClone(DEFAULTS);
try {
  const saved = JSON.parse(localStorage.getItem(STORE)) || {};
  for (const k in DEFAULTS) if (k in saved) state[k] = k === 'mat' ? { ...DEFAULTS.mat, ...saved.mat } : saved[k];
  // раньше вместо наклона была длина тени при высоте 10 px
  if ('shadowLen' in saved && !('lightTilt' in saved)) state.lightTilt = +(Math.atan(saved.shadowLen / 10) * 180 / Math.PI).toFixed(1);
} catch {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

// ---------- WebGL ----------
const glc = document.createElement('canvas');
const gl = glc.getContext('webgl2', { antialias: false, alpha: false });
gl.getExtension('EXT_color_buffer_float');
const bgCtx = document.getElementById('bg').getContext('2d', { alpha: false });
const fxCtx = document.getElementById('fx').getContext('2d', { alpha: false });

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

// проход 2: каустика. Сетка над стеклом, каждая вершина летит туда, куда попадёт луч
// после преломления в скруглённой фаске и плоском дне. Яркость = во сколько раз сжался треугольник.
const CAUSTIC_VS = `#version 300 es
precision highp float;
uniform sampler2D heightTex, sharp;
uniform vec2 view, docSize, grid, tilt, origin, extent;
uniform float scrollY, bevel, glassH, chanN;
out vec2 src;
out float cov;

float height(vec2 doc) {
  float b = texture(heightTex, doc / docSize).r;
  return bevel * 0.5 * smoothstep(0.0, 1.0, b);
}

void main() {
  int q = gl_VertexID / 6, c = gl_VertexID % 6;
  ivec2 k = c == 0 ? ivec2(0, 0) : c == 1 || c == 3 ? ivec2(1, 0) : c == 4 ? ivec2(1, 1) : ivec2(0, 1);
  vec2 g = vec2(float(q % int(grid.x) + k.x), float(q / int(grid.x) + k.y)) / grid;
  vec2 css = origin + g * extent;
  vec2 doc = css + vec2(0.0, scrollY);

  float e = 2.5;
  vec2 gh = vec2(height(doc + vec2(e, 0)) - height(doc - vec2(e, 0)), height(doc + vec2(0, e)) - height(doc - vec2(0, e))) / (2.0 * e);
  vec3 d = normalize(vec3(tilt, 1.0));            // z — вниз, к стене
  vec3 r1 = refract(d, normalize(vec3(-gh, -1.0)), 1.0 / chanN);
  vec3 r2 = refract(r1, vec3(0, 0, -1), chanN);
  cov = texture(sharp, doc / docSize).g;
  if (dot(r1, r1) < 0.5 || dot(r2, r2) < 0.5) { cov = 0.0; r2 = d; } // полное внутреннее отражение
  vec2 land = css + r2.xy * glassH / r2.z;

  src = css;
  gl_Position = vec4(land.x / view.x * 2.0 - 1.0, 1.0 - land.y / view.y * 2.0, 0, 1);
}`;

const CAUSTIC_FS = `#version 300 es
precision highp float;
uniform float texScale;
in vec2 src;
in float cov;
out vec4 o;
void main() {
  vec2 a = dFdx(src), b = dFdy(src);
  float density = abs(a.x * b.y - a.y * b.x) * texScale * texScale;
  o = vec4(vec3(min(cov * density, 12.0)), 1.0);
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
uniform sampler2D lightTex, shade, sharp, causticTex, heightTex;
uniform vec2 halfRes, view, docSize, shadowOff, tilt, toLight;
uniform float scrollY, glassH, caustic, causticSoft, frost, absorb, fxGain, texScale;
uniform float tone, rimWidth, rim, rimShade, rimAmb;
uniform float bevel, disp, lens, lensRefr, lensEnv, reflect, envDark, irid, envAngle, time;
uniform float dim, colorAmt, addGain, shadowStr, shadowDark, shadowAmb, shadowSoft, textShadow;
uniform vec3 wall;
out vec4 o;

vec3 lightAt(vec2 css) { return texture(lightTex, vec2(css.x / view.x, 1.0 - css.y / view.y)).rgb; }
vec3 S(vec2 doc) { return texture(shade, doc / docSize).rgb; }
vec3 H(vec2 doc) { return texture(sharp, doc / docSize).rgb; }

vec3 wallOf(vec3 L) {
  float lum = max(L.r, max(L.g, L.b));
  float lit = smoothstep(0.0, 0.6, lum);
  return mix(wall * (1.0 - dim), wall, lit) * mix(vec3(1.0), L / max(lum, 1e-3), min(colorAmt * lit, 1.0)) + L * addGain;
}

// толщина стекла: купол по размытой форме
float thick(vec2 doc) { return bevel * 0.5 * smoothstep(0.0, 1.0, texture(heightTex, doc / docSize).r); }

// процедурная студия: d — куда смотрит луч (длина = насколько косо). Софтбокс со стороны света, второй слабее, тёмный «пол»
float studio(vec2 d) {
  float a = atan(d.y, d.x) - envAngle, r = length(d);
  float base = 0.85 - envDark * 0.8 * smoothstep(0.3, 1.0, r);
  float box1 = 0.25 * smoothstep(0.6, 0.95, cos(a)) * smoothstep(0.2, 0.6, r);
  float box2 = 0.5 * smoothstep(0.9, 0.99, cos(a - 2.3)) * smoothstep(0.35, 0.8, r);
  float stripe = 0.35 * smoothstep(0.96, 1.0, cos(a + 1.8)) * smoothstep(0.5, 0.9, r);
  return clamp(base + box1 + box2 + stripe, 0.0, 1.5);
}

vec3 spectrumFilm(float t) {
  return clamp(vec3(abs(t * 6.0 - 3.0) - 1.0, 2.0 - abs(t * 6.0 - 2.0), 2.0 - abs(t * 6.0 - 4.0)), 0.0, 1.0);
}

void main() {
  bool fx = gl_FragCoord.x >= halfRes.x;
  vec2 fc = vec2(fx ? gl_FragCoord.x - halfRes.x : gl_FragCoord.x, gl_FragCoord.y);
  vec2 css = vec2(fc.x, halfRes.y - fc.y) / halfRes * view;
  vec2 doc = css + vec2(0.0, scrollY);

  if (!fx) {
    // стена получает свет, прошедший мимо (или сквозь) элементы, висящие над ней
    vec2 q = doc - shadowOff;
    vec3 m = S(q);
    // матовое стекло сверху размывает то, что под ним
    float fr = H(doc).g * frost;
    vec3 L0 = lightAt(css);
    if (fr > 0.0) {
      L0 = vec3(0.0);
      for (int i = 0; i < 9; i++) L0 += lightAt(css + vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * fr) / 9.0;
    }
    // прямой свет перекрыт стеклом там, где луч к этой точке прошёл бы через него;
    // прошедший сквозь стекло свет лёг в каустику
    float gBlock = S(doc - tilt * glassH).b;
    // размытие берёт уже усреднённый mip-уровень, иначе тонкие фокусные линии рассыпаются в точки
    float cr = (causticSoft + shadowSoft * 0.5 + fr) * 0.66;
    float lod = log2(max(1.0, cr * texScale));
    vec3 caust = vec3(0.0);
    for (int i = 0; i < 9; i++) {
      vec2 p9 = css + vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * cr;
      caust += textureLod(causticTex, vec2(p9.x / view.x, 1.0 - p9.y / view.y), lod).rgb * (i == 4 ? 0.2 : 0.1);
    }
    vec3 L = L0 * mix(vec3(1.0), (1.0 - gBlock) + mix(vec3(gBlock), caust, caustic) * (1.0 - absorb), shadowStr);

    float occl = max(m.r * textShadow, m.g) * shadowStr;
    L *= 1.0 - occl;
    // тень = сколько света отсюда ушло (заслонил элемент или увело стекло)
    float blocked = clamp(max(L0.r, max(L0.g, L0.b)) - max(L.r, max(L.g, L.b)), 0.0, 1.0);

    float lum = max(L.r, max(L.g, L.b));
    float lit = smoothstep(0.0, 0.6, lum);
    vec3 chroma = L / max(lum, 1e-3);
    vec3 col = mix(wall * (1.0 - dim), wall, lit) * mix(vec3(1.0), chroma, min(colorAmt * lit, 1.0)) + L * addGain;
    col *= (1.0 - blocked * shadowDark) * (1.0 - max(occl, gBlock * shadowStr * 0.5) * shadowAmb);

    // фаска стекла: тонкая кромка внутри края. Тело стекла чуть темнее стены — иначе блику некуда светлеть.
    // Сторона к свету бликует (ярче и в цвет зайчика), обратная темнеет
    vec3 hc = H(doc);
    if (hc.g > 0.0) {
      // объём: наклон купола искажает то, что позади, а на крутом краю лучи уходят вбок и видят студию.
      // У каждого канала свой показатель преломления — отсюда радужная бахрома на переходах светлого и тёмного
      vec2 g = vec2(thick(doc + vec2(1.5, 0)) - thick(doc - vec2(1.5, 0)), thick(doc + vec2(0, 1.5)) - thick(doc - vec2(0, 1.5))) / 3.0;
      // купол пологий (наклон у края ~0.4) — для студии и Френеля усиливаем кривизну
      vec2 gs = g * 2.5;
      float steep = clamp(length(gs), 0.0, 1.0);
      float cosT = inversesqrt(1.0 + dot(gs, gs));
      float F = 0.04 + 0.96 * pow(1.0 - cosT, 3.0);
      vec3 glass;
      for (int c = 0; c < 3; c++) {
        float k = 1.0 + disp * 0.35 * (float(c) - 1.0);
        float behind = wallOf(lightAt(css - g * lensRefr * k))[c];
        // окружение = студия (тёмные зоны) + настоящий свет зайчиков вокруг: край отражает и преломляет
        // то, что лежит в стороне, куда он наклонён, — блик бежит за зайчиком
        float through = studio(gs * 0.8 * k) * wall[c] + lightAt(css + gs * k * 60.0)[c] * 0.6;
        float mirror = studio(-gs * 1.2 * k) * wall[c] + lightAt(css - gs * k * 90.0)[c] * 1.2;
        glass[c] = mix(mix(behind, through, steep * lensEnv), mirror, F * reflect);
      }
      // плёнка: перелив по толщине и наклону, сильнее у края
      vec3 film = spectrumFilm(fract(thick(doc) * 0.09 + dot(gs, vec2(0.8, 0.5)) * 0.5 + time * 0.03));
      glass = mix(glass, glass * (0.55 + film * 0.9), irid * (0.3 + steep));
      // зайчик, прошедший сквозь край, вспыхивает в толще
      glass += L0 * steep * 0.35;
      col = mix(col, glass, hc.g * lens);
      col *= 1.0 - tone * hc.g;
      vec2 grad = vec2(H(doc + vec2(1, 0)).b - H(doc - vec2(1, 0)).b, H(doc + vec2(0, 1)).b - H(doc - vec2(0, 1)).b);
      float edge = smoothstep(0.5, 0.6, hc.b) * (1.0 - smoothstep(0.68, 0.9, hc.b)) * hc.g;
      float facing = dot(-normalize(grad + 1e-6), toLight);
      float l0 = max(L0.r, max(L0.g, L0.b));
      vec3 tint = mix(vec3(1.0), L0 / max(l0, 1e-3), min(l0, 1.0) * 0.6);
      float hl = rim * edge * pow(max(facing, 0.0), 2.0) * mix(min(l0 * 2.0, 1.0), 1.0, rimAmb);
      col = mix(col, tint, clamp(hl, 0.0, 1.0));
      col *= 1.0 - clamp(rimShade * edge * max(-facing, 0.0), 0.0, 1.0) * 0.6;
    }
    o = vec4(col, 1.0);
  } else {
    // свет на тёмных элементах
    o = vec4(lightAt(css) * H(doc).r * fxGain, 1.0);
  }
}`;

function program(fs, vs = VS) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const u = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}
const lightProg = program(LIGHT_FS);
const composeProg = program(COMPOSE_FS);
const causticProg = program(CAUSTIC_FS, CAUSTIC_VS);
const blurProg = program(BLUR_FS);
gl.bindVertexArray(gl.createVertexArray());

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
const heightTex = texture(), heightTmp = texture(), heightFb = gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D, causticTex);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
const lightFb = gl.createFramebuffer(), causticFb = gl.createFramebuffer();

// ---------- карта сцены ----------
// shade: R — текст (размыт по тени), G — непрозрачное (размыто по тени), B — стекло (размыто по фаске)
// sharp: R — непрозрачное, G — стекло. Всё в координатах документа, 1 px = 1 css px.
let docSize = [1, 1];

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

function drawText(ctx) {
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!n.nodeValue.trim() || p.closest('#panel, #toggle, script, style')) return NodeFilter.FILTER_REJECT;
      const g = p.closest('[data-m]');
      return g && state.mat[g.dataset.m] !== 'glass' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  ctx.textBaseline = 'alphabetic';
  for (let node; (node = walker.nextNode());) {
    const cs = getComputedStyle(node.parentElement);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const upper = cs.textTransform === 'uppercase';
    const fm = ctx.measureText('Hg');
    const asc = fm.fontBoundingBoxAscent, desc = fm.fontBoundingBoxDescent;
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

let glassEls = [];

function buildMask() {
  glassEls = [];
  const de = document.documentElement;
  docSize = [de.clientWidth, de.scrollHeight];
  const [w, h] = docSize;
  const [text, tctx] = layer(w, h), [solid, sctx] = layer(w, h), [glass, gctx] = layer(w, h);

  for (const el of document.querySelectorAll('[data-m]')) {
    const mat = state.mat[el.dataset.m];
    if (mat !== 'none') drawShape(mat === 'glass' ? gctx : sctx, el);
    if (mat === 'glass') glassEls.push(el.matches('img') ? el : el.querySelector('[data-shape]') || el);
  }
  if (state.mat.text === 'shadow') drawText(tctx);

  upload(shadeTex, combine(w, h, [[text, '#f00', state.shadowSoft], [solid, '#0f0', state.shadowSoft], [glass, '#00f', state.shadowSoft]]));
  upload(sharpTex, combine(w, h, [[solid, '#f00', 0], [glass, '#0f0', 0], [glass, '#00f', state.rimWidth / 2]]));
  buildHeight();
}

// размытие в полном разрешении документа: σ = скругление / 2, 33 отсчёта покрывают ±2.7σ
const HEIGHT_RES = 1;
function buildHeight() {
  const w = Math.ceil(docSize[0] * HEIGHT_RES), h = Math.ceil(docSize[1] * HEIGHT_RES);
  for (const t of [heightTex, heightTmp]) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.HALF_FLOAT, null);
  }
  // два одинаковых прохода (σ/√2 каждый): второй гасит рябь от редких отсчётов первого
  const step = Math.max(0.25, state.bevel * 0.5 * HEIGHT_RES / 6 / Math.SQRT2);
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
}

// ---------- кадр ----------
const LIGHT_RES = 0.35, CAUSTIC_RES = 0.5, CELL = 3;
let W = 0, H = 0, LW = 0, LH = 0, CW = 0, CH = 0;
function resize() {
  W = Math.ceil(innerWidth * state.res);
  H = Math.ceil(innerHeight * state.res);
  LW = Math.ceil(innerWidth * LIGHT_RES);
  LH = Math.ceil(innerHeight * LIGHT_RES);
  glc.width = W * 2; glc.height = H;
  for (const ctx of [bgCtx, fxCtx]) { ctx.canvas.width = W; ctx.canvas.height = H; }
  CW = Math.ceil(innerWidth * CAUSTIC_RES);
  CH = Math.ceil(innerHeight * CAUSTIC_RES);
  for (const [tex, fb, w, h] of [[lightTex, lightFb, LW, LH], [causticTex, causticFb, CW, CH]]) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  }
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

// инструменты настройки — не сохраняются
const tools = { paused: false, cursor: false };
let clock = 0, lastNow = 0, mouse = null;
addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; });
document.documentElement.addEventListener('pointerleave', () => { mouse = null; });

// направление света: вдоль оси зайчиков (вниз, свет сверху) или своё
function lightDir() {
  if (!state.linkDir) return state.shadowDir * Math.PI / 180;
  let a = -state.angle * Math.PI / 180;
  if (Math.sin(a) < 0) a += Math.PI;
  return a;
}

function frame(now) {
  if (!tools.paused) clock += Math.min(now - lastNow, 100);
  lastNow = now;
  const common = { view: [innerWidth, innerHeight], scrollY, time: clock / 1000 };
  const cursorOn = tools.cursor && mouse ? 1 : 0;
  const cursor = mouse ? [(mouse[0] - innerWidth / 2) / innerHeight, (innerHeight / 2 - mouse[1] + scrollY * state.parallax) / innerHeight] : [0, 0];

  gl.bindFramebuffer(gl.FRAMEBUFFER, lightFb);
  gl.viewport(0, 0, LW, LH);
  gl.useProgram(lightProg.p);
  setUniforms(lightProg.u, { ...common, size: [LW, LH], cursorOn, cursor });
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  // наклон света общий; тень сдвигается на высоту × tg(наклона)
  const sd = lightDir();
  const slope = Math.tan(state.lightTilt * Math.PI / 180);
  const tilt = [Math.cos(sd) * slope, Math.sin(sd) * slope];
  const shadowOff = tilt.map(v => v * state.uiH);

  gl.bindFramebuffer(gl.FRAMEBUFFER, causticFb);
  gl.viewport(0, 0, CW, CH);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(causticProg.p);
  setUniforms(causticProg.u, { ...common, docSize, tilt, texScale: CAUSTIC_RES });
  bindTextures(causticProg, [[heightTex, 'heightTex'], [sharpTex, 'sharp']]);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  // свет от стекла улетает максимум на высоту × наклон + скругление — с таким запасом проверяем видимость
  const reach = state.glassH * Math.hypot(...tilt) * 2 + state.bevel;
  for (const el of glassEls) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -reach || r.top > innerHeight + reach || r.right < -reach || r.left > innerWidth + reach) continue;
    const grid = [Math.ceil(r.width / CELL), Math.ceil(r.height / CELL)];
    gl.uniform2f(causticProg.u.origin, r.left, r.top);
    gl.uniform2f(causticProg.u.extent, r.width, r.height);
    gl.uniform2fv(causticProg.u.grid, grid);
    for (let c = 0; c < 3; c++) {
      gl.colorMask(c === 0, c === 1, c === 2, false);
      gl.uniform1f(causticProg.u.chanN, state.ior * (1 + state.disp * 0.06 * (c - 1)));
      gl.drawArrays(gl.TRIANGLES, 0, grid[0] * grid[1] * 6);
    }
  }
  gl.colorMask(true, true, true, true);
  gl.disable(gl.BLEND);
  gl.bindTexture(gl.TEXTURE_2D, causticTex);
  gl.generateMipmap(gl.TEXTURE_2D);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, W * 2, H);
  gl.useProgram(composeProg.p);
  const toLight = [-Math.cos(sd), -Math.sin(sd)];
  // студия развёрнута к источнику света
  const envAngle = Math.atan2(toLight[1], toLight[0]);
  setUniforms(composeProg.u, { ...common, halfRes: [W, H], docSize, shadowOff, tilt, toLight, envAngle, wall: hex(state.wall), texScale: CAUSTIC_RES });
  bindTextures(composeProg, [[lightTex, 'lightTex'], [shadeTex, 'shade'], [sharpTex, 'sharp'], [causticTex, 'causticTex'], [heightTex, 'heightTex']]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  bgCtx.drawImage(glc, 0, 0, W, H, 0, 0, W, H);
  // слой бликов смешивается со всей страницей — прячем, когда он пустой
  const fxOn = state.fxGain > 0;
  fxCtx.canvas.style.display = fxOn ? '' : 'none';
  if (fxOn) fxCtx.drawImage(glc, W, 0, W, H, 0, 0, W, H);
  requestAnimationFrame(frame);
}

// ---------- панель ----------
const panel = document.getElementById('panel');

function applyCss() {
  for (const [group] of MATERIALS) document.body.dataset[group] = state.mat[group];
  document.documentElement.style.background = state.wall;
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
}

const togglePanel = () => panel.classList.toggle('hidden');
document.getElementById('toggle').onclick = togglePanel;
addEventListener('keydown', e => {
  if (e.target.closest('input, select, textarea')) return;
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
  requestAnimationFrame(frame);
});
