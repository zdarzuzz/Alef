'use strict';
// All values intended for tuning are here. Time in seconds; dimensions in source-image pixels.
const CONFIG = {
  lightRadius: 0.11, // fraction of the SHORTER screen side (formerly .18)
  distortion: 0.013, // optical ripple intensity in normalized screen coordinates
  trailLength: 16, // shader history capacity, 1..16
  trailDecay: 0.21, // seconds, fading when the cursor stops
  lightInertia: 0.2,
  mirrorGlint: 1.08,
  glintSize: 1.24, // mirror highlight only
  sceneZoom: 1.14, // uniform close-up, no anatomical distortion
  flashBrightness: 1,
  openAngle: 57, // degrees around a fixed elbow
  restAngle: 113,
  handSpeed: 1, // global sequence speed; 1 = 5.55 seconds
  curtainTravel: 270, // source pixels, wing entrance distance
  curtainTimes: [
    [0, 0.78],
    [0.1, 0.88],
    [0.22, 1.05],
    [0.32, 1.15],
  ], // staggered entrances
  curtainRest: 0.68, // fraction of travel while exploring in darkness
  frameDurations: [0.14, 0.15, 0.17, 0.12, 0.18, 0.15, 0.14, 0.15], // 1.20 sec, hard cuts
  timeline: {
    reveal: 1.15,
    reach: 1.7,
    uncover: 2.45,
    winkEnd: 3.65,
    cover: 4.45,
    retract: 5.05,
    end: 5.35,
  },
  mirror: { x: 852, y: 435, rx: 161, ry: 187 },
  elbow: { x: 1100, y: 945 },
  hand: { x: 795, y: 455, size: 440 },
  maxDpr: 2,
  aboutURL: '', // set the actual story route here; empty = local placeholder
  sound: false, // no extra UI on initial screen; enable quiet original notes here
};
const W = 1672,
  H = 941,
  TAU = Math.PI * 2;
const $ = (id) => document.getElementById(id),
  stage = $('prologue');
let view = $('view');
const assets = window.NAMI_ASSETS || {};
const load = (name) =>
  new Promise((resolve, reject) => {
    let im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(Error('Asset: ' + name));
    im.src = assets[name] || 'assets/' + name;
  });
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, t) => a + (b - a) * t;
const phase = (t, a, b) => ease((t - a) / (b - a));
let scene,
  hand,
  reflection,
  frames = [],
  ready = false;
const comp = document.createElement('canvas');
comp.width = W;
comp.height = H;
const ctx = comp.getContext('2d');
let renderer,
  cssW = 1,
  cssH = 1,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  dpr = 1;
let mode = 'idle',
  startTime = 0,
  mouse = { x: 0, y: 0, active: false },
  smooth = { x: 0, y: 0 },
  glint = { x: 0, y: 0 },
  speed = 0,
  lastTime = 0,
  history = [],
  lastEmit = 0,
  lit = 0,
  lastPaint = '',
  focusFlash = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize() {
  cssW = stage.clientWidth || innerWidth;
  cssH = stage.clientHeight || innerHeight;
  dpr = Math.min(devicePixelRatio || 1, CONFIG.maxDpr);
  view.width = Math.round(cssW * dpr);
  view.height = Math.round(cssH * dpr);
  scale = Math.max(cssW / W, cssH / H) * CONFIG.sceneZoom;
  offsetX = (cssW - W * scale) / 2;
  offsetY = (cssH - H * scale) / 2;
  renderer?.resize();
  if (!mouse.active) {
    mouse.x = cssW / 2;
    mouse.y = cssH / 2;
    smooth = { ...mouse };
    glint = { ...mouse };
  }
}
function setPointer(e) {
  if (mode !== 'idle') return;
  const was = mouse.active;
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;
  if (!was) {
    smooth = { x: mouse.x, y: mouse.y };
    glint = { ...smooth };
    history = [];
  }
}
function leave() {
  if (mode === 'idle') mouse.active = false;
}
function begin() {
  if (!ready || mode !== 'idle') return;
  mode = 'play';
  startTime = performance.now();
  if (!mouse.active) {
    mouse.x = cssW / 2;
    mouse.y = cssH / 2;
    smooth = { ...mouse };
  }
  mouse.active = true;
  lit = 1;
  playNotes();
}
let audio;
function playNotes() {
  if (!CONFIG.sound) return;
  try {
    audio = audio || new AudioContext();
    audio.resume();
    const now = audio.currentTime;
    [261.63, 392, 329.63, 523.25].forEach((f, i) => {
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t = now + i * 0.9;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.025, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g);
      g.connect(audio.destination);
      o.start(t);
      o.stop(t + 1.7);
    });
  } catch {}
}

function done() {
  mode = 'done';
  parent.postMessage('nami-done', '*');
}
function transform(angle, fn) {
  ctx.save();
  ctx.translate(CONFIG.elbow.x, CONFIG.elbow.y);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.translate(-CONFIG.elbow.x, -CONFIG.elbow.y);
  fn();
  ctx.restore();
}
function mirrorDraw() {
  const { x, y, rx, ry } = CONFIG.mirror;
  ctx.save();
  ctx.shadowColor = '#161022a0';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, rx + 4, ry + 4, 0, 0, TAU);
  ctx.fillStyle = '#24202b';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 2, ry - 2, 0, 0, TAU);
  ctx.clip();
  ctx.drawImage(reflection, x - rx, y - ry, rx * 2, ry * 2);
  const gloss = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  gloss.addColorStop(0, '#e1d4e125');
  gloss.addColorStop(0.4, '#08061900');
  gloss.addColorStop(1, '#0c102229');
  ctx.fillStyle = gloss;
  ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  const rim = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  ['#413d47', '#f7eee3', '#9992a0', '#fff3e6', '#534b57', '#d0c4bd'].forEach((v, i) =>
    rim.addColorStop(i / 5, v),
  );
  ctx.strokeStyle = rim;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 6, ry - 6, 0, 0, TAU);
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e7e1d6b0';
  ctx.stroke();
}
function frameAt(t) {
  let p = t - CONFIG.timeline.uncover;
  if (p < 0 || t >= CONFIG.timeline.winkEnd) return 0;
  for (let i = 0; i < CONFIG.frameDurations.length; i++) {
    p -= CONFIG.frameDurations[i];
    if (p < 0) return i;
  }
  return 0;
}
function pose(t, play) {
  const a = CONFIG.timeline;
  let ma = 0,
    ha = CONFIG.restAngle,
    visible = false;
  if (t >= a.reveal && t < a.retract) {
    visible = true;
    if (t < a.reach) ha = mix(CONFIG.restAngle, 0, phase(t, a.reveal, a.reach));
    else if (t < a.uncover) ma = ha = mix(0, CONFIG.openAngle, phase(t, a.reach, a.uncover));
    else if (t < a.winkEnd) ma = ha = CONFIG.openAngle;
    else if (t < a.cover) ma = ha = mix(CONFIG.openAngle, 0, phase(t, a.winkEnd, a.cover));
    else ha = mix(0, CONFIG.restAngle, phase(t, a.cover, a.retract));
  }
  return {
    ma,
    ha,
    visible,
    frame: frameAt(t),
    curtain: CONFIG.curtainTimes.map(([a, b]) => (play ? phase(t, a, b) : 0)),
  };
}
// Map skin tones once, before the first frame. Preserve the embroidered cuff and alpha.
function cobaltHand(source) {
  const layer = document.createElement('canvas');
  const w = layer.width = source.naturalWidth;
  const h = layer.height = source.naturalHeight;
  const brush = layer.getContext('2d');
  brush.drawImage(source, 0, 0);
  let frame;
  try {
    frame = brush.getImageData(0, 0, w, h);
  } catch (error) {
    // Local file previews can block pixel reads. Keep the original artwork visible.
    if (error.name === 'SecurityError') return source;
    throw error;
  }
  const pixels = frame.data;
  const mixTone = (a, b, amount) => a + (b - a) * amount;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x);
      if (!pixels[i + 3]) continue;
      const skin = clamp((1.224 - y / h - 0.64 * x / w) * 55);
      if (!skin) continue;
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      const light = clamp((0.26 * r + 0.61 * g + 0.13 * b - 28) / 170);
      const gold = clamp((r - b - 3) / 48) * clamp((r - g - 4) / 20);
      const glint = Math.pow(light, 4);
      const red = mixTone(5 + 32 * light + 105 * glint, 166 + 115 * light, gold);
      const green = mixTone(13 + 74 * light + 80 * glint, 76 + 136 * light, gold);
      const blue = mixTone(36 + 143 * light + 52 * glint, 17 + 97 * light, gold);
      pixels[i] = mixTone(r, red, skin);
      pixels[i + 1] = mixTone(g, green, skin);
      pixels[i + 2] = mixTone(b, blue, skin);
    }
  }
  brush.putImageData(frame, 0, 0);
  return layer;
}
function compose(p) {
  const key = [
    p.ma.toFixed(2),
    p.ha.toFixed(2),
    p.visible,
    p.frame,
    ...p.curtain.map((x) => x.toFixed(3)),
  ].join('/');
  if (key === lastPaint) return false;
  lastPaint = key;
  ctx.drawImage(scene, 0, 0, W, H);
  ctx.drawImage(frames[p.frame], 710, 307, 280, 285);
  for (let i = 0; i < 4; i++) {
    const progress = p.curtain[i];
    if (progress >= 1) continue;
    ctx.save();
    if (i % 2) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    ctx.translate(-(i < 2 ? 510 : 420) * progress, 0);
    if (i >= 2) ctx.translate(-90, 0);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(485, 0);
    ctx.bezierCurveTo(470, 130, 50, 240, 291, 445);
    ctx.bezierCurveTo(475, 620, 58, 710, 466, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(scene, 0, 0, W, H);
    ctx.restore();
  }
  transform(p.ma, mirrorDraw);
  if (p.visible)
    transform(p.ha, () => {
      const { x, y, size } = CONFIG.hand;
      ctx.drawImage(hand, x, y, size, size);
    });
  return true;
}
// All shader values use CSS screen coordinates (normalized to the viewport).
const VERT = `attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.,1.);}`;
const FRAG = `precision mediump float;
uniform sampler2D u_scene; uniform vec2 u_size,u_source,u_offset,u_cursor,u_glint,u_mask,u_maskR; uniform float u_scale,u_radius,u_speed,u_distort,u_light,u_reveal,u_play,u_time,u_glintPower,u_glintSize; uniform vec2 u_history[16];uniform float u_weight[16];
float sd(vec2 p,vec2 q){return length((p-q)*u_size/min(u_size.x,u_size.y));}
void main(){vec2 p=vec2(gl_FragCoord.x/u_size.x,1.-gl_FragCoord.y/u_size.y);float d=sd(p,u_cursor);float trail=0.;vec2 flow=vec2(0.);for(int i=0;i<16;i++){float dd=sd(p,u_history[i]);float f=exp(-dd*dd/(u_radius*u_radius*.42))*u_weight[i];trail=max(trail,f*.40);vec2 q=(p-u_history[i]);flow+=vec2(q.y,-q.x)*f;}
float core=1.-smoothstep(u_radius*.20,u_radius,d);float l=clamp(max(core,trail)*u_light+u_reveal,0.,1.);vec2 bend=flow*u_distort*u_speed*7.*(1.-u_reveal);bend+=vec2(sin(p.y*36.+u_time*3.),cos(p.x*30.-u_time*2.))*u_distort*.14*trail*u_speed*(1.-u_reveal);
vec2 uv=((p+bend)*u_size-u_offset)/u_scale/u_source;vec3 dark=vec3(38.,19.,29.)/255.;vec3 art=texture2D(u_scene,clamp(uv,vec2(.001),vec2(.999))).rgb;
if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)art=dark;
vec2 m=(p-u_mask)/u_maskR;float inside=1.-smoothstep(.97,1.,length(m));vec2 g=(p-u_glint)*u_size/min(u_size.x,u_size.y)/u_glintSize;float gg=length(g);float shine=exp(-gg*gg/.000045)*.8+exp(-gg*gg/.0018)*.16+exp(-abs(g.x)*520.-abs(g.y)*29.)*.32+exp(-abs(g.y)*520.-abs(g.x)*29.)*.32;float contact=1.-smoothstep(.9,1.05,length((u_cursor-u_mask)/u_maskR));art+=vec3(1.,.91,.80)*shine*inside*contact*u_glintPower*u_light*(1.-u_play);
vec3 col=mix(dark,art,l);float dot=1.-smoothstep(.0018,.0048,d);col=mix(col,vec3(1.,.98,.93),dot*u_light*(1.-u_play));gl_FragColor=vec4(col,1.);}`;
function glRenderer() {
  const gl = view.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw Error('WebGL unavailable');
  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a_pos');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const loc = (n) => gl.getUniformLocation(p, 'u_' + n),
    f = (n, v) => gl.uniform1f(loc(n), v),
    v = (n, x, y) => gl.uniform2f(loc(n), x, y);
  gl.uniform1i(loc('scene'), 0);
  let uploaded = false;
  return {
    type: 'WebGL',
    resize() {
      gl.viewport(0, 0, view.width, view.height);
    },
    draw(s) {
      if (s.dirty || !uploaded) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, comp);
        uploaded = true;
      }
      // gl_FragCoord uses device pixels, so pass physical resolution, offset and scale consistently.
      v('size', view.width, view.height);
      v('source', W, H);
      v('offset', offsetX * dpr, offsetY * dpr);
      f('scale', scale * dpr);
      v('cursor', smooth.x / cssW, smooth.y / cssH);
      v('glint', glint.x / cssW, glint.y / cssH);
      v('mask', (offsetX + CONFIG.mirror.x * scale) / cssW, (offsetY + CONFIG.mirror.y * scale) / cssH);
      v('maskR', (CONFIG.mirror.rx * scale) / cssW, (CONFIG.mirror.ry * scale) / cssH);
      f('radius', CONFIG.lightRadius);
      f('speed', speed);
      f('distort', CONFIG.distortion);
      f('light', lit);
      f('reveal', s.reveal);
      f('play', s.play ? 1 : 0);
      f('time', s.time);
      f('glintPower', CONFIG.mirrorGlint);
      f('glintSize', CONFIG.glintSize);
      const xy = [],
        w = [];
      for (let i = 0; i < 16; i++) {
        const h = history[i];
        xy.push(h ? h.x / cssW : 0, h ? h.y / cssH : 0);
        w.push(h && i < CONFIG.trailLength ? Math.exp(-(s.now - h.t) / 1000 / CONFIG.trailDecay) : 0);
      }
      gl.uniform2fv(gl.getUniformLocation(p, 'u_history[0]'), new Float32Array(xy));
      gl.uniform1fv(gl.getUniformLocation(p, 'u_weight[0]'), new Float32Array(w));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
function canvasRenderer() {
  const c = view.getContext('2d'),
    layer = document.createElement('canvas'),
    l = layer.getContext('2d'),
    light = document.createElement('canvas'),
    k = light.getContext('2d');
  return {
    type: 'Canvas 2D',
    resize() {
      light.width = layer.width = view.width;
      light.height = layer.height = view.height;
    },
    draw(s) {
      const w = view.width,
        h = view.height,
        r = CONFIG.lightRadius * Math.min(w, h);
      c.fillStyle = '#26131d';
      c.fillRect(0, 0, w, h);
      l.clearRect(0, 0, w, h);
      l.globalCompositeOperation = 'source-over';
      l.globalAlpha = 1;
      l.drawImage(comp, offsetX * dpr, offsetY * dpr, W * scale * dpr, H * scale * dpr);
      l.globalCompositeOperation = 'destination-in';
      k.clearRect(0, 0, w, h);
      k.fillStyle = `rgba(255,255,255,${s.reveal})`;
      k.fillRect(0, 0, w, h);
      function spot(x, y, r, a) {
        const g = k.createRadialGradient(x * dpr, y * dpr, r * 0.18, x * dpr, y * dpr, r);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        k.fillStyle = g;
        k.fillRect(x * dpr - r, y * dpr - r, r * 2, r * 2);
      }
      for (const h of history)
        spot(h.x, h.y, r * 0.7, 0.3 * lit * Math.exp(-(s.now - h.t) / 1000 / CONFIG.trailDecay));
      spot(smooth.x, smooth.y, r, lit);
      l.drawImage(light, 0, 0);
      l.globalCompositeOperation = 'source-over';
      c.drawImage(layer, 0, 0);
      if (!s.play && lit > 0.01) {
        const mx = offsetX + CONFIG.mirror.x * scale,
          my = offsetY + CONFIG.mirror.y * scale,
          rx = CONFIG.mirror.rx * scale,
          ry = CONFIG.mirror.ry * scale;
        if (((mouse.x - mx) / rx) ** 2 + ((mouse.y - my) / ry) ** 2 < 1) {
          c.save();
          c.beginPath();
          c.ellipse(mx * dpr, my * dpr, rx * dpr, ry * dpr, 0, 0, TAU);
          c.clip();
          const gx = glint.x * dpr,
            gy = glint.y * dpr,
            gr = r * 0.5 * CONFIG.glintSize;
          const g = c.createRadialGradient(gx, gy, 0, gx, gy, gr);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.13, '#fff6dfdb');
          g.addColorStop(0.32, '#fff6df40');
          g.addColorStop(1, '#fff6df00');
          c.globalAlpha = Math.min(1, lit * CONFIG.mirrorGlint);
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          const rays = gr * 0.66;
          for (const horizontal of [true, false]) {
            const a = c.createLinearGradient(
              gx - (horizontal ? rays : 0),
              gy - (horizontal ? 0 : rays),
              gx + (horizontal ? rays : 0),
              gy + (horizontal ? 0 : rays),
            );
            a.addColorStop(0, '#fff7e200');
            a.addColorStop(0.5, '#fffdf3d0');
            a.addColorStop(1, '#fff7e200');
            c.strokeStyle = a;
            c.lineWidth = 1.4 * dpr;
            c.beginPath();
            c.moveTo(gx - (horizontal ? rays : 0), gy - (horizontal ? 0 : rays));
            c.lineTo(gx + (horizontal ? rays : 0), gy + (horizontal ? 0 : rays));
            c.stroke();
          }
          c.restore();
        }
        c.globalAlpha = lit;
        c.fillStyle = 'white';
        c.beginPath();
        c.arc(smooth.x * dpr, smooth.y * dpr, 2.1 * dpr, 0, TAU);
        c.fill();
        c.globalAlpha = 1;
      }
    },
  };
}
function initRenderer() {
  try {
    if (new URLSearchParams(location.search).has('canvas')) throw Error('Canvas forced');
    return glRenderer();
  } catch (e) {
    console.warn(e); // A WebGL-owned canvas cannot be reused for 2D; replace when needed.
    const n = view.cloneNode();
    view.replaceWith(n);
    return canvasRendererFor(n);
  }
}
// Work around context ownership in the fallback by assigning the actual canvas binding.
function canvasRendererFor(n) {
  view = n;
  return canvasRenderer();
}
function tick(now) {
  requestAnimationFrame(tick);
  if (!ready || mode === 'done') return;
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  const dx = mouse.x - smooth.x,
    dy = mouse.y - smooth.y;
  smooth.x += dx * CONFIG.lightInertia;
  smooth.y += dy * CONFIG.lightInertia;
  speed = mix(speed, clamp((Math.hypot(dx, dy) / Math.min(cssW, cssH)) * 15), 0.17);
  const mx = offsetX + CONFIG.mirror.x * scale,
    my = offsetY + CONFIG.mirror.y * scale;
  glint.x = mix(glint.x, mx + (smooth.x - mx) * 0.74, 0.12);
  glint.y = mix(glint.y, my + (smooth.y - my) * 0.78, 0.12);
  lit = mix(lit, mouse.active ? 1 : 0, Math.min(1, dt * 11));
  if (mouse.active && Math.hypot(dx, dy) > 1.3 && now - lastEmit > 15) {
    history.unshift({ x: smooth.x, y: smooth.y, t: now });
    history.length = Math.min(16, history.length);
    lastEmit = now;
  }
  if (!mouse.active) history = [];
  let t = 0,
    reveal = 0,
    play = mode === 'play';
  if (play) {
    t = ((now - startTime) / 1000) * CONFIG.handSpeed;
    if (reduced) t *= 3;
    reveal = phase(t, 0, CONFIG.timeline.reveal);
    if (t >= CONFIG.timeline.end) {
      done();
      return;
    }
  }
  const dirty = compose(pose(t, play));
  renderer.draw({ dirty, reveal, play, time: now / 1000, now });
}
stage.addEventListener('pointermove', setPointer);
stage.addEventListener('pointerenter', setPointer);
stage.addEventListener('pointerleave', leave);
stage.addEventListener('pointercancel', leave);
stage.addEventListener('pointerdown', (e) => {
  setPointer(e);
  begin();
});
stage.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    begin();
  }
});
window.addEventListener('resize', resize);
(async () => {
  try {
    const loaded = await Promise.all(
      [
        'scene.jpg',
        'hand.webp',
        'reflection.jpg',
        ...Array.from({ length: 8 }, (_, i) => 'face-' + i + '.webp'),
      ].map(load),
    );
    [scene, hand, reflection] = loaded;
    hand = cobaltHand(hand);
    frames = loaded.slice(3);
    renderer = initRenderer();
    resize();
    ready = true;
    setTimeout(begin, reduced ? 80 : 1550);
    window.NAMI = {
      CONFIG,
      renderer: renderer.type,
      get state() {
        return mode;
      },
      get pose() {
        return lastPaint;
      },
    };
    requestAnimationFrame(tick);
  } catch (e) {
    console.error(e);
    parent.postMessage('nami-done', '*');
  }
})();

addEventListener('pointerdown', () => parent.postMessage('nami-note', '*'));
addEventListener('keydown', () => parent.postMessage('nami-note', '*'));
