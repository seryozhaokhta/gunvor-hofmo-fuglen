// Изображение за матовым стеклом. Картинка проявляется из тумана, курсор или палец
// протирают стекло, протёртое место медленно запотевает снова. Поверх — живое зерно.
// Режим «stipple»: картинка собирается из точек, под курсором точки разлетаются, как перья.

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform sampler2D img;
uniform sampler2D mask;
uniform vec2 res;       // холст, px
uniform vec2 imgRes;    // картинка, px
uniform float t;
uniform float reveal;   // 0 — туман, 1 — проявлено
uniform float fogAdd;   // дополнительный туман (от прокрутки)
uniform vec2 drift;     // смаз по скорости курсора
uniform vec3 bg;        // цвет бумаги
uniform float mode;     // 0 — туман, 1 — точки
uniform float fitMode;  // 0 — cover, 1 — contain
uniform vec2 grid;      // атлас кадров: колонки, строки
uniform float fa, fb, fmix; // два соседних кадра и доля второго
uniform float zoom;
uniform vec2 center;   // какая точка картинки стоит в центре экрана
uniform float feather;  // ширина растушёвки краёв картинки
uniform vec2 wind;     // смещение клубов ветром от курсора
uniform vec2 body;     // где на экране тело птицы (uv)
uniform float gust;    // время с начала взмаха вниз, с
uniform vec4 drops[3]; // капли дождя: x, y головы (uv), сколько живёт, ширина

float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(rnd(i), rnd(i + vec2(1., 0.)), f.x), mix(rnd(i + vec2(0., 1.)), rnd(i + 1.), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; }
  return v;
}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

vec2 fit(vec2 u) {
  float ra = res.x / res.y, ia = imgRes.x / imgRes.y;
  vec2 s = vec2(1.);
  if (fitMode < .5) { if (ra > ia) s.y = ia / ra; else s.x = ra / ia; }
  else { if (ra > ia) s.x = ra / ia; else s.y = ia / ra; }
  return (u - .5) * s / zoom + center;
}

float cellLum(vec2 st, float f) {
  vec2 c = vec2(mod(f, grid.x), floor(f / grid.x));
  return texture2D(img, (c + clamp(st, .003, .997)) / grid).r;
}

float lum(vec2 st) {
  // за краями картинки — бумага
  vec2 e = smoothstep(vec2(0.), vec2(feather), st) * smoothstep(vec2(0.), vec2(feather), 1. - st);
  float v = mix(cellLum(st, fa), cellLum(st, fb), fmix);
  return mix(1., v, e.x * e.y);
}

void main() {
  float m = texture2D(mask, uv).r;
  vec2 st = fit(uv);
  float grainT = floor(t * 18.);
  // зерно крупное, по 2 пикселя, и с резким контрастом
  // клубы: шум, искажённый сам собой дважды, — завихрения, как пар на холодном стекле
  vec2 asp = vec2(res.x / res.y, 1.);
  vec2 q = uv * asp * 2.2 + wind;
  // порыв от взмаха: от тела птицы расходится волна и раздвигает туман
  vec2 fromBody = (uv - body) * asp;
  float dB = length(fromBody);
  float ring = exp(-pow((dB - gust * .55) * 5., 2.)) * exp(-gust * 1.6);
  q -= normalize(fromBody + 1e-4) * ring * .35;
  // дыхание («puster for deg»): туман вдыхает и выдыхает раз в ~6 с —
  // на вдохе сжимается к птице и густеет, на выдохе расползается и редеет
  float breath = .5 + .5 * sin(t * 1.047);
  vec2 bq = body * asp * 2.2;
  q = bq + (q - bq) * (1. + .07 * breath);
  // течения («Strømmene driver ham»): туман вытянут в полосы, полосы идут с разной скоростью,
  // местами навстречу — как вода под стеклом
  float lane = sin(uv.y * 6.5 + 2. * fbm(vec2(uv.y * 2.5, t * .03)));
  vec2 cq = vec2(q.x * .55 - t * (.04 + .06 * lane), q.y * 1.6);
  vec2 flow = vec2(fbm(cq + vec2(t * .05, -t * .03)), fbm(q + vec2(5.2, 1.3) - t * .04));
  float cloud = smoothstep(.25, .85, fbm(mix(q, cq, .6) + flow * 1.6 + vec2(0., t * .02)));
  cloud *= (1. - ring * .7) * mix(.7, 1.25, breath);
  // дождь («Det har regnet»): капля стекает по стеклу и оставляет чистую дорожку,
  // в ней птица видна резко; дорожка медленно запотевает обратно
  float rain = 0.;
  for (int k = 0; k < 3; k++) {
    vec4 d = drops[k];
    if (d.z <= 0.) continue;
    float x = d.x + .006 * sin(uv.y * 23. + d.x * 40.) + .003 * sin(uv.y * 71.);
    float dx = abs(uv.x - x) * asp.x;
    float above = d.y - uv.y;                       // насколько точка выше головы капли
    float trail = smoothstep(d.w, d.w * .3, dx) * step(0., above) * exp(-above * 1.1) * exp(-d.z * .12);
    float head = smoothstep(d.w * 1.6, 0., length(vec2(dx, (uv.y - d.y) * .8)));
    rain = max(rain, max(trail, head));
  }
  cloud *= 1. - rain;
  float g = hash(uv * res + grainT) - .5;

  if (mode < .5) {
    // туман: размытие диском, радиус падает там, где стекло протёрто
    float clear = clamp(reveal + m, 0., 1.);
    float breathe = .005 * (sin(t * .7) + 1.);
    float r = mix(.11, .0, clear) + breathe * (1. - m) + fogAdd * .12 + .007 * sin(3.1416 * fmix) + cloud * .015 * (1. - m);
    float acc = 0., wsum = 0.;
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      float a = fi * 2.39996 + hash(uv * res) * 6.283;
      float rr = r / zoom * sqrt((fi + .5) / 14.); // при увеличении размытие не должно расти
      vec2 o = vec2(cos(a), sin(a)) * rr + drift * (fi / 14. - .5) * (1. - m * .5);
      acc += lum(st + o);
      wsum += 1.;
    }
    float v = acc / wsum;
    // молочная пелена стекла поверх
    float milk = (1. - clear) * .45 + fogAdd * .5 + cloud * .14 * (1. - m) + breath * .04 * (1. - rain);
    v = mix(v, .93, milk);
    // места, где птица прижата к стеклу: самые тёмные перья проступают резко,
    // в полном разрешении, без тумана; клубы шума медленно гуляют и прячут часть из них
    float sharp = lum(st);
    float contact = max(smoothstep(.28, .58, 1. - sharp) * (1. - cloud * .6), rain * .95) * reveal;
    v = mix(v, sharp, contact);
    v += g * (.07 + cloud * .16) * (1. - contact * .6);
    gl_FragColor = vec4(bg * v, 1.);
  } else {
    // точки: каждая клетка — точка, если картинка там достаточно тёмная
    vec2 cell = floor(uv * res / 2.);
    float h = rnd(cell);
    float h2 = rnd(cell + 91.7);
    // под курсором точки срываются с места и летят
    vec2 off = (vec2(h, h2) - .5) * m * .25 + drift * m * 2.;
    float d = 1. - lum(st + off);
    d = pow(d, .85) * (.25 + reveal * .9);
    float ink = d > .02 ? step(h, d) : 0.;
    float v = 1. - ink * .92;
    v += g * .05;
    gl_FragColor = vec4(bg * v, 1.);
  }
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}

function texture(gl, unit) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

export function createFog(canvas, image, { mode = 'fog', fit = 'cover', bg = [0.87, 0.87, 0.87], reduced = false, cols = 1, rows = 1, count = 1 } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  texture(gl, 0);
  // источник — картинка, атлас кадров или видео; видео перезаливается в текстуру каждый кадр
  const isVideo = typeof HTMLVideoElement !== 'undefined' && image instanceof HTMLVideoElement;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

  // маска протирания: маленький холст, курсор рисует в нём мягкие пятна
  const mc = document.createElement('canvas');
  mc.width = mc.height = 128;
  const mx = mc.getContext('2d');
  mx.fillStyle = '#000'; mx.fillRect(0, 0, 128, 128);
  texture(gl, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mc);

  const U = (n) => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(['res', 'imgRes', 't', 'reveal', 'fogAdd', 'drift', 'bg', 'mode', 'fitMode', 'grid', 'fa', 'fb', 'fmix', 'zoom', 'feather', 'center', 'wind', 'body', 'gust', 'drops'].map((n) => [n, U(n)]));
  gl.uniform1i(U('img'), 0);
  gl.uniform1i(U('mask'), 1);
  gl.uniform2f(u.imgRes, (image.videoWidth || image.naturalWidth || image.width) / cols, (image.videoHeight || image.naturalHeight || image.height) / rows);
  gl.uniform2f(u.grid, cols, rows);
  gl.uniform1f(u.feather, count > 1 || isVideo ? 0.12 : 0.04);
  gl.uniform3f(u.bg, bg[0], bg[1], bg[2]);
  gl.uniform1f(u.mode, mode === 'stipple' ? 1 : 0);
  gl.uniform1f(u.fitMode, fit === 'contain' ? 1 : 0);

  let reveal = reduced ? 1 : 0, revealTarget = reduced ? 1 : 0;
  let fogAdd = 0;
  const drift = [0, 0];
  let last = null;
  let raf = 0, running = false;
  const t0 = performance.now();
  // взмах: фаза идёт медленно сама и разгоняется от движения курсора или прокрутки
  let phase = 0, push = 0, speed = 0, lastNow = t0;
  // ветер: курсор сдувает клубы, они медленно оседают обратно; порыв — от каждого взмаха вниз
  const wind = [0, 0], windV = [0, 0];
  let gustT = 9, lastFrame = -1;
  // капли: до трёх сразу, новая — раз в 3–7 секунд
  const drops = new Float32Array(12);
  let nextDrop = 1.5;
  const dropV = [0, 0, 0];

  function size() {
    const r = canvas.getBoundingClientRect();
    // туман в разрешении 1:1 — зерно остаётся резким, как в понравившемся варианте
    const dpr = mode === 'stipple' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    if (count > 1) {
      // птица во весь экран: на широком кадр заполняет ширину (верх и низ срезаны),
      // на узком тоже ширину — кончики крыльев касаются краёв
      const wide = r.width >= r.height;
      gl.uniform1f(u.fitMode, wide ? 0 : 1);
      gl.uniform1f(u.zoom, wide ? 1.56 : 1.6);
      const cx = wide ? 0.44 : 0.42, cy = 0.58, z = wide ? 1.56 : 1.6;
      gl.uniform2f(u.center, cx, cy);
      // тело птицы в кадре ≈ (0.3, 0.68); обратное к fit(): u = (st − center)·zoom/s + .5, s = (1, 1/ra)
      const ra = r.width / r.height;
      gl.uniform2f(u.body, (0.3 - cx) * z + 0.5, (0.68 - cy) * z * ra + 0.5);
    } else if (isVideo) {
      // плакат: видео заполняет весь экран (cover), крылья уходят за края;
      // птица в вырезанном кадре — в центре, хвост ≈ (0.32, 0.72)
      const ra = r.width / r.height, ia = image.videoWidth / image.videoHeight;
      const wide = ra >= 1;
      // на ПК — крупнее и выше слова; на телефоне кадр уже экрана, поэтому чуть отдаляем, чтобы птица читалась
      // центр масс птицы за весь взмах ≈ (0.41, 0.59) кадра — его и ставим в центр экрана
      const z = wide ? 1.18 : 0.8, cx = 0.41, cy = 0.59;
      gl.uniform1f(u.fitMode, 0);
      gl.uniform1f(u.zoom, z);
      gl.uniform2f(u.center, cx, cy);
      const sx = ra > ia ? 1 : ra / ia, sy = ra > ia ? ia / ra : 1;
      gl.uniform2f(u.body, (0.32 - cx) * z / sx + 0.5, (0.72 - cy) * z / sy + 0.5);
    } else {
      gl.uniform1f(u.zoom, 1);
      gl.uniform2f(u.center, 0.5, 0.5);
    }
  }

  function render(now) {
    reveal += (revealTarget - reveal) * 0.06;
    const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
    if (count > 1) {
      // скорость догоняет толчок с инерцией — без рывков
      speed += (0.9 + push * 30 - speed) * 0.04;
      push *= 0.94;
      phase += dt * speed;
      const f = ((phase % count) + count) % count;
      const a = Math.floor(f);
      gl.uniform1f(u.fa, a); gl.uniform1f(u.fb, (a + 1) % count); gl.uniform1f(u.fmix, f - a);
      // кадр 2 — крылья пошли вниз: запускаем порыв
      if (a === 2 && lastFrame !== 2) gustT = 0;
      lastFrame = a;
    }
    if (isVideo) {
      // слоумо: в покое ~0.4 скорости, курсор и прокрутка разгоняют до ~1.4
      speed += (0.42 + push * 2 - speed) * 0.05;
      push *= 0.94;
      const rate = Math.round(Math.max(0.1, Math.min(1.6, speed)) * 50) / 50;
      if (Math.abs(image.playbackRate - rate) > 0.01) image.playbackRate = rate;
      if (image.readyState >= 2) {
        gl.activeTexture(gl.TEXTURE0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      }
      // крылья пошли вниз (≈ 22% петли): порыв по туману
      const ph = image.duration ? image.currentTime / image.duration : 0;
      if (ph > 0.22 && lastFrame < 0.22) gustT = 0;
      lastFrame = ph;
    }
    drift[0] *= 0.9; drift[1] *= 0.9;
    gustT += dt;
    windV[0] = windV[0] * 0.95 + drift[0] * 0.02; windV[1] = windV[1] * 0.95 + drift[1] * 0.02;
    wind[0] = (wind[0] - windV[0]) * 0.995; wind[1] = (wind[1] - windV[1]) * 0.995;
    gl.uniform2f(u.wind, wind[0], wind[1]);
    gl.uniform1f(u.gust, gustT);
    if (mode !== 'stipple' && (count > 1 || isVideo)) {
      nextDrop -= dt;
      for (let k = 0; k < 3; k++) {
        if (drops[k * 4 + 2] <= 0) continue;
        drops[k * 4 + 2] += dt;
        // капля то задерживается, то срывается — как настоящая
        dropV[k] += (Math.random() < 0.02 ? 0.25 : -0.02) * dt * 10;
        dropV[k] = Math.max(0.03, Math.min(0.35, dropV[k]));
        drops[k * 4 + 1] += dropV[k] * dt;
        if (drops[k * 4 + 2] > 22) drops[k * 4 + 2] = 0;
      }
      if (nextDrop <= 0) {
        nextDrop = 3 + Math.random() * 4;
        const k = [0, 1, 2].find((i) => drops[i * 4 + 2] <= 0);
        if (k !== undefined) {
          drops.set([0.08 + Math.random() * 0.84, -0.05 + Math.random() * 0.3, 0.001, 0.009 + Math.random() * 0.008], k * 4);
          dropV[k] = 0.06 + Math.random() * 0.08;
        }
      }
      gl.uniform4fv(u.drops, drops);
    }
    // стекло запотевает обратно
    mx.globalCompositeOperation = 'source-over';
    mx.fillStyle = 'rgba(0,0,0,0.012)';
    mx.fillRect(0, 0, 128, 128);
    if (mode === 'stipple') {
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mc);
    }
    gl.uniform1f(u.t, (now - t0) / 1000);
    gl.uniform1f(u.reveal, reveal);
    gl.uniform1f(u.fogAdd, fogAdd);
    gl.uniform2f(u.drift, drift[0], drift[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now) {
    if (!running) return;
    render(now);
    raf = requestAnimationFrame(frame);
  }

  function wipe(x, y, rad) {
    // в режиме тумана курсор стекло больше не протирает — только машет крыльями и смазывает
    if (mode !== 'stipple') return;
    const g = mx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    mx.globalCompositeOperation = 'lighter';
    mx.fillStyle = g;
    mx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 128;
    const y = ((e.clientY - r.top) / r.height) * 128;
    if (last) {
      // смаз по направлению движения, и протираем всю линию, а не точками
      drift[0] = Math.max(-.08, Math.min(.08, drift[0] + ((x - last[0]) / 128) * 0.25));
      drift[1] = Math.max(-.08, Math.min(.08, drift[1] + ((y - last[1]) / 128) * 0.25));
      push = Math.min(0.5, push + Math.hypot(x - last[0], y - last[1]) * 0.004);
      const steps = Math.ceil(Math.hypot(x - last[0], y - last[1]) / 3);
      for (let i = 1; i <= steps; i++) wipe(last[0] + ((x - last[0]) * i) / steps, last[1] + ((y - last[1]) * i) / steps, 12);
    } else wipe(x, y, 12);
    last = [x, y];
  }
  function onLeave() { last = null; }
  function onDown(e) {
    const r = canvas.getBoundingClientRect();
    wipe(((e.clientX - r.left) / r.width) * 128, ((e.clientY - r.top) / r.height) * 128, 22);
  }
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);

  const ro = new ResizeObserver(() => { size(); if (!running) render(performance.now()); });
  ro.observe(canvas);
  size();
  render(performance.now());

  const api = {
    // для отладки: кадр в произвольный момент, когда вкладка скрыта и rAF стоит
    debugFrame(r, ms) { reveal = r; revealTarget = r; render(t0 + ms); },
    debugDrop(x, y, age) { drops.set([x, y, age, 0.009], 0); dropV[0] = 0.0001; nextDrop = 99; },
    show(v) { revealTarget = reduced ? 1 : v ? 1 : 0; },
    fog(v) { fogAdd = Math.max(0, Math.min(1, v)); },
    flap(px) { push = Math.min(0.5, push + Math.abs(px) * 0.0015); },
    play() { if (running) return; running = true; raf = requestAnimationFrame(frame); },
    pause() { running = false; cancelAnimationFrame(raf); },
    destroy() {
      running = false; cancelAnimationFrame(raf); ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
  // ?capture — запись кадров для поста: кадр в заданный момент, видео ставится на нужное время
  if (import.meta.env?.DEV || (typeof location !== 'undefined' && location.search.includes('capture'))) {
    canvas._fog = api;
    api.captureFrame = async (ms, videoTime) => {
      running = false; cancelAnimationFrame(raf);
      reveal = revealTarget = 1;
      if (isVideo) {
        image.pause();
        await new Promise((res) => { image.addEventListener('seeked', res, { once: true }); image.currentTime = videoTime; });
      }
      render(t0 + ms);
    };
  }
  return api;
}
