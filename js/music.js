// Ветер, струны и предметы лавки. Все звуки синтезируются локально.
(() => {
  let ctx,
    bus,
    air,
    enabled = true,
    noise,
    beat = 0,
    last = -1000;
  const key = () => location.hash.slice(1) || 'home';

  function label() {
    const b = document.getElementById('music');
    if (!b) return;
    b.setAttribute('aria-pressed', String(enabled));
    b.title = enabled ? 'Выключить звук' : 'Включить звук';
    b.setAttribute('aria-label', b.title);
    b.innerHTML =
      '<svg viewBox="0 0 36 32" aria-hidden="true"><path d="M14 24V7L30 3V21M14 12L30 8"/><ellipse cx="9" cy="25" rx="5" ry="3.5"/><ellipse cx="25" cy="22" rx="5" ry="3.5"/>' +
      (enabled ? '' : '<path class="muted" d="M3 3L33 30"/>') +
      '</svg>';
  }
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      bus = ctx.createGain();
      bus.gain.value = 0.48;
      bus.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
      const a = noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      src.buffer = noise;
      src.loop = true;
      filter.type = 'lowpass';
      filter.frequency.value = 490;
      const lfo = ctx.createOscillator(),
        depth = ctx.createGain();
      depth.gain.value = 160;
      lfo.frequency.value = 0.073;
      lfo.connect(depth);
      depth.connect(filter.frequency);
      lfo.start();
      air = ctx.createGain();
      air.gain.value = 0.07;
      src.connect(filter);
      filter.connect(air);
      air.connect(bus);
      src.start();
      ctx.onstatechange = startScore;
      startScore();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function envelope(source, t, d, v, attack) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.00001, t);
    gain.gain.linearRampToValueAtTime(v, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.00001, t + d);
    source.connect(gain);
    gain.connect(bus);
  }
  function tone(f, delay, length, v, end = f, attack = 0.013) {
    const o = ctx.createOscillator(),
      t = ctx.currentTime + delay;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + length * 0.78);
    envelope(o, t, length, v, attack);
    o.start(t);
    o.stop(t + length + 0.01);
  }
  function hush(hz, end, delay, d, v, a = 0.018) {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      t = ctx.currentTime + delay;
    s.buffer = noise;
    s.loop = true;
    f.type = 'bandpass';
    f.Q.value = 0.72;
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(end, t + d);
    s.connect(f);
    envelope(f, t, d, v, a);
    s.start(t, Math.random() * 4);
    s.stop(t + d + 0.01);
  }
  function bell(f, v) {
    for (const [r, g, d] of [
      [1, 1, 2.1],
      [2.012, 0.26, 1.1],
      [2.68, 0.14, 0.55],
    ])
      tone(f * r, 0, d, v * g);
  }
  function material(type) {
    if (!enabled || !ctx || ctx.state !== 'running' || document.hidden) return;
    switch (type) {
      case 'lantern': {
        const pitch = Math.random() < 0.5 ? 1174.66 : 987.77;
        bell(pitch, 0.032);
        tone(pitch * 1.49, 0.088, 1.28, 0.015);
        break;
      }
      case 'bird': {
        const f = 1550 + Math.random() * 420;
        for (const dt of [0, 0.19, 0.54]) {
          tone(f, dt, 0.13, 0.018, f * 1.45, 0.042);
          tone(f * 1.43, dt + 0.075, 0.112, 0.012, f * 1.05, 0.019);
        }
        break;
      }
      case 'wax':
        for (const [dt, f] of [
          [0, 155],
          [0.075, 250],
          [0.17, 305],
        ]) {
          tone(f, dt, 0.145, 0.102, f * 2.35, 0.025);
          hush(1050, 260, dt, 0.125, 0.094);
        }
        tone(175, 0.15, 0.13, 0.096, 470);
        hush(430, 160, 0.08, 0.32, 0.15);
        tone(330, 0, 0.15, 0.16, 89);
        tone(125, 0.086, 0.24, 0.09, 355);
        hush(600, 180, 0, 0.25, 0.17);
        break;
      case 'glass':
        bell(880 + Math.random() * 120, 0.089);
        tone(1680, 0.04, 0.48, 0.017);
        break;
      case 'cloth':
        hush(380, 1320, 0, 1.45, 0.19, 0.32);
        hush(1350, 340, 0.33, 1.25, 0.11, 0.25);
        break;
      case 'paper':
        hush(3200, 890, 0, 0.23, 0.115);
        hush(1600, 5100, 0.062, 0.115, 0.09);
        break;
      case 'quill':
        hush(4200, 940, 0, 0.33, 0.1, 0.043);
        hush(1500, 3600, 0.12, 0.12, 0.048);
        break;
      case 'leaf':
        hush(1800, 4100, 0, 0.12, 0.087);
        hush(3800, 1100, 0.093, 0.17, 0.097);
        tone(440, 0, 0.055, 0.042, 183);
        tone(550, 0.095, 0.05, 0.035, 197);
        break;
      case 'sea':
        hush(480, 1800, 0, 3.5, 0.16, 0.91);
        break;
      case 'trees':
        hush(1600, 3400, 0, 2.1, 0.049, 0.45);
        break;
      case 'compass':
        bell(587, 0.024);
        break;
      case 'walk':
        for (let i = 0; i < 4; i++) hush(420, 121, i * 0.37, 0.29, 0.18);
        break;
      case 'sand':
        hush(950, 280, 0, 2.5, 0.11, 0.78);
        break;
    }
  }
  const line = [
    [293.66, 349.23, 440, 0],
    [392, 349.23, 329.63, 0],
    [293.66, 329.63, 349.23, 440],
    [523.25, 0, 440, 392],
    [349.23, 0, 293.66, 261.63],
    [220, 261.63, 293.66, 0],
    [329.63, 392, 349.23, 329.63],
    [293.66, 0, 0, 0],
  ];
  function phrase() {
    if (!enabled || !ctx || ctx.state !== 'running' || document.hidden) return;
    const n = beat++;
    const nami = key() === 'about';
    air.gain.setTargetAtTime(nami ? 0 : 0.07, ctx.currentTime, 0.3);
    const bar = n % line.length;
    const bass = [146.83, 130.81, 146.83, 130.81, 116.54, 110, 130.81, 146.83][bar];
    tone(bass, 0, 3.7, 0.053, bass * 0.999, 0.14);
    tone(bass * 1.5, 0.975, 2.4, 0.029);
    line[bar].forEach((f, j) => {
      if (!f) return;
      const t = j * 0.4875;
      tone(f, t, 2.45, j % 2 ? 0.043 : 0.065, f * 0.999, 0.032);
      tone(f * 2, t, 1.15, 0.013);
      tone(f * 3, t, 0.48, 0.005);
      tone(f, t + 0.35, 1.1, 0.009);
      if (key() === 'market' && j === 2) {
        tone(f * 2, t, 2.6, 0.035);
        tone(f * 4.02, t + 0.035, 1.12, 0.009);
      }
    });
    switch (key()) {
      case 'home':
        if (n % 2 === 0) {
          hush(660, 280, 0, 4, 0.084, 1.1);
          for (let j = 0; j < 6; j++)
            hush(2500 + Math.random() * 1400, 950, j * 0.29, 0.55, 0.021, 0.11);
        }
        break;
      case 'market':
        if (n % 4 === 1) material('lantern');
        break;
      case 'studio':
        if (n % 4 === 2) {
          tone(143, 0.65, 0.28, 0.079, 383, 0.04);
          hush(670, 190, 0.66, 0.32, 0.09);
        }
        for (let i = 0; i < 6; i++) {
          const t = Math.random() * 1.5,
            h = 260 + Math.random() * 220;
          for (const offset of [0, 0.21, 0.52]) {
            hush(h, 1.3 * h, t + offset, 0.42, 0.047, 0.1);
            hush(h * 2.4, h * 1.65, t + offset, 0.38, 0.02, 0.08);
          }
        }
        if (n % 2 === 0)
          for (const t of [0, 0.22, 0.69]) {
            tone(390, t, 0.12, 0.031, 162);
            hush(1200, 340, t, 0.125, 0.052);
          }
        if (n % 3 === 0) {
          for (let j = 0; j < 3; j++) hush(1350, 2300, j * 0.28, 0.31, 0.024, 0.05);
          tone(275, 0.95, 0.24, 0.011, 230);
        }
        break;
      case 'atlas':
        if (n % 3 === 1) material('bird');
        if (n % 4 === 0) material(n % 8 === 0 ? 'sea' : 'sand');
        break;
    }
  }
  window.sfx = material;
  window.chime = () => {
    if (performance.now() - last > 800) {
      last = performance.now();
      material('glass');
    }
  };
  addEventListener('DOMContentLoaded', () => {
    label();
    unlock();
  });
  addEventListener('pointerdown', unlock, true);
  addEventListener('keydown', unlock, true);
  addEventListener(
    'click',
    (e) => {
      const t = e.target;
      if (t.closest('#music')) {
        enabled = !enabled;
        label();

        if (enabled) {
          unlock();
          startScore();
        }
        if (bus) {
          bus.gain.cancelScheduledValues(ctx.currentTime);
          bus.gain.setTargetAtTime(enabled ? 0.48 : 0, ctx.currentTime, 0.018);
        }
        if (enabled) material('quill');
        return;
      }
      if (!t.closest('button,summary,.signature a')) return;
      unlock();
      material(
        t.closest('nav,.signature a')
          ? 'quill'
          : t.closest('#controls')
            ? 'wax'
            : t.closest('#marks,.cover,.touch,#relicList')
              ? 'glass'
              : t.closest('.close,.dismiss,summary')
                ? 'paper'
                : 'leaf',
      );
    },
    true,
  );
  addEventListener('message', (e) => {
    if (
      e.data === 'nami-note' &&
      Array.from(document.querySelectorAll('iframe')).some((f) => f.contentWindow === e.source)
    ) {
      unlock();
      material('paper');
    }
  });
  let playing = false;
  function startScore() {
    if (playing || !enabled || !ctx || ctx.state !== 'running' || document.hidden) return;
    playing = true;
    phrase();
    setInterval(phrase, 1950);
  }
  document.addEventListener('visibilitychange', startScore);
  addEventListener('touchend', unlock, { capture: true, passive: true });
})();
