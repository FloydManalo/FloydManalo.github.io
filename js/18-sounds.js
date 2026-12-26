/* Sound design: every sound is made live with the Web Audio API (no audio files). Starts after your first click, low volume, with a mute button in the sidebar. */
(function () {
  let on = true;
  try {
    on = localStorage.getItem('sound') !== 'off';
  } catch (e) {}
  let ctx = null,
    master = null,
    unlocked = false;
  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 1.1;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(o) {
    if (!on || !unlocked) return;
    const c = audio();
    if (!c) return;
    const f = o.f || 600,
      dur = o.dur || 0.09,
      vol = o.vol || 0.12,
      t = c.currentTime + (o.delay || 0),
      osc = c.createOscillator(),
      g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }
  function whoosh() {
    if (!on || !unlocked) return;
    const c = audio();
    if (!c) return;
    const len = c.sampleRate * 1.05,
      buf = c.createBuffer(1, len, c.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(),
      bp = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    src.buffer = buf;
    bp.type = 'lowpass';
    bp.Q.value = 0.6;
    bp.frequency.setValueAtTime(250, t);
    bp.frequency.exponentialRampToValueAtTime(1400, t + 0.45);
    bp.frequency.exponentialRampToValueAtTime(300, t + 1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start(t);
  }
  /* sci-fi set: fast pitch sweeps and stepped notes on square, saw and sine waves */
  const seq = (notes, step, o) =>
    notes.forEach((f, i) => tone(Object.assign({ f, delay: i * step }, o)));
  const S = {
    pop: () => {
      tone({ f: 1800, to: 420, dur: 0.07, vol: 0.07, type: 'square' });
      tone({ f: 210, to: 90, dur: 0.09, vol: 0.12 });
    },
    tick: () => tone({ f: 2600, to: 3400, dur: 0.022, vol: 0.022, type: 'square' }),
    primary: () => {
      tone({ f: 300, to: 1500, dur: 0.12, vol: 0.07, type: 'sawtooth' });
      seq([1480, 1976], 0.06, { dur: 0.09, vol: 0.06, type: 'square' });
    },
    light: () => seq([660, 990, 1320, 1980], 0.05, { dur: 0.1, vol: 0.05, type: 'square' }),
    dark: () => seq([1320, 990, 660, 440], 0.05, { dur: 0.1, vol: 0.05, type: 'square' }),
    open: () => {
      tone({ f: 180, to: 1600, dur: 0.18, vol: 0.06, type: 'sawtooth' });
      tone({ f: 2400, dur: 0.05, vol: 0.04, type: 'square', delay: 0.17 });
    },
    notice: () => seq([1568, 2349, 1568, 2349], 0.055, { dur: 0.045, vol: 0.05, type: 'square' }),
    boop: () => {
      tone({ f: 520, to: 1040, dur: 0.08, vol: 0.1 });
      tone({ f: 1560, dur: 0.07, vol: 0.04, type: 'square', delay: 0.08 });
    },
    start: () => seq([392, 587, 784, 1175, 1568], 0.06, { dur: 0.13, vol: 0.06, type: 'square' }),
    finish: () => seq([1568, 1175, 784, 587, 392], 0.07, { dur: 0.15, vol: 0.06, type: 'square' }),
  };
  const typeBlip = () =>
    tone({
      f: [1175, 1397, 1760, 2093][(Math.random() * 4) | 0],
      dur: 0.025,
      vol: 0.022,
      type: 'square',
    });
  /* Intro sound: a warm C major chord while loading, a swell as the Earth grows, a holographic hum and data chirps during each scan, then a digital glitch.
   Everything is quiet, so it feels like space without being loud or spooky.
   Browsers block sound until the visitor taps, so it starts at once if allowed, or joins in at the first tap. */
  const I = { stage: '', end: 0, bus: null, pad: null };
  const live = () => on && ctx && ctx.state === 'running';
  function out() {
    if (!I.bus) {
      I.bus = ctx.createGain();
      I.bus.connect(master);
    }
    return I.bus;
  }
  function note(f, dur, vol, delay = 0, to) {
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(out());
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function air(dur, from, to, vol) {
    const n = Math.ceil(ctx.sampleRate * dur),
      b = ctx.createBuffer(1, n, ctx.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(),
      q = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    s.buffer = b;
    q.type = 'bandpass';
    q.Q.value = 0.7;
    q.frequency.setValueAtTime(from, t);
    q.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(q);
    q.connect(g);
    g.connect(out());
    s.start(t);
  }
  function pad() {
    if (I.pad) return;
    const t = ctx.currentTime,
      g = ctx.createGain(),
      q = ctx.createBiquadFilter();
    q.type = 'lowpass';
    q.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.03, t + 1.2);
    const os = [130.81, 196, 261.63, 329.63].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = [-4, 3, 4, -3][i];
      o.connect(q);
      o.start(t);
      return o;
    });
    q.connect(g);
    g.connect(out());
    I.pad = { g, q, os, born: t };
  }
  function padTo(v, secs, end) {
    if (!I.pad) return;
    const t = ctx.currentTime,
      g = I.pad.g.gain,
      /* start from the volume it has right now. A pad made a moment ago is still silent, but the browser
         would report full volume for it, which made a loud burst when the first click came late */
      now = t - I.pad.born < 0.05 ? 0.0001 : Math.min(0.06, Math.max(0.0001, g.value));
    g.cancelScheduledValues(t);
    g.setValueAtTime(now, t);
    g.setTargetAtTime(v, t, secs / 3);
    if (end) {
      I.pad.os.forEach((o) => o.stop(t + secs * 2));
      I.pad = null;
    }
  }
  /* the beam: two slightly different low tones (they shimmer against each other) through a moving filter, with a fast flutter */
  function beam(s, text) {
    const t = ctx.currentTime,
      q = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      flut = ctx.createGain(),
      lfo = ctx.createOscillator(),
      deep = ctx.createGain();
    q.type = 'bandpass';
    q.Q.value = 3.5;
    q.frequency.setValueAtTime(text ? 520 : 420, t);
    q.frequency.exponentialRampToValueAtTime(text ? 3000 : 2200, t + s);
    lfo.frequency.setValueAtTime(18, t);
    lfo.frequency.linearRampToValueAtTime(34, t + s);
    deep.gain.value = 0.38;
    flut.gain.value = 0.62;
    lfo.connect(deep);
    deep.connect(flut.gain);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.115, t + 0.12);
    g.gain.setValueAtTime(0.115, t + s * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + s + 0.12);
    [1, 1.006].forEach((k) => {
      const w = ctx.createOscillator();
      w.type = 'sawtooth';
      w.frequency.value = (text ? 196 : 130.81) * k;
      w.connect(q);
      w.start(t);
      w.stop(t + s + 0.2);
    });
    q.connect(flut);
    flut.connect(g);
    g.connect(out());
    lfo.start(t);
    lfo.stop(t + s + 0.2);
  }
  /* glitch: a few very short, random square-wave bursts with gaps, like a signal breaking up */
  function glitch(delay, len, vol) {
    const t0 = ctx.currentTime + delay,
      q = ctx.createBiquadFilter(),
      step = len / 8;
    q.type = 'lowpass';
    q.frequency.value = 3800;
    q.connect(out());
    for (let i = 0; i < 8; i++) {
      if (i && Math.random() < 0.3) continue;
      const t = t0 + i * step,
        o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(90 + Math.random() * Math.random() * 2400, t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.002);
      g.gain.setValueAtTime(vol, t + step * 0.6);
      g.gain.linearRampToValueAtTime(0, t + step * 0.7);
      o.connect(g);
      g.connect(q);
      o.start(t);
      o.stop(t + step);
    }
  }
  /* one tiny data chirp, placed left or right */
  function chirp(f, dur, vol, delay, side) {
    const t = ctx.currentTime + delay,
      c = ctx.createOscillator(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    c.type = 'triangle';
    c.frequency.setValueAtTime(f, t);
    c.frequency.exponentialRampToValueAtTime(f * 1.35, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    c.connect(g);
    if (p) {
      p.pan.value = side;
      g.connect(p);
      p.connect(out());
    } else g.connect(out());
    c.start(t);
    c.stop(t + dur + 0.02);
  }
  const PLAY = {
    load: () => pad(),
    grow: (s) => {
      pad();
      padTo(0.055, s);
      I.pad.q.frequency.setTargetAtTime(1800, ctx.currentTime, s / 2);
      note(196, s, 0.035, 0, 392);
      air(s, 300, 1500, 0.03);
    },
    land: () => {
      padTo(0.009, 0.7);
      note(180, 0.5, 0.06, 0, 55);
      glitch(0.05, 0.18, 0.028);
    },
    /* holographic scan: a fluttering beam that sweeps upward, small data chirps, then a glitch */
    scan: (s, text) => {
      beam(s, text);
      const high = [1567.98, 1760, 2093, 2349.32, 2637.02, 3135.96, 3520],
        n = text ? 20 : 14;
      for (let i = 0; i < n; i++) {
        const p = (i + 0.3 + Math.random() * 0.4) / n,
          t = (0.5 - Math.sin(Math.asin(1 - 2 * p) / 3)) * s * 0.94,
          f = high[(Math.random() * high.length) | 0];
        chirp(f, 0.03 + Math.random() * 0.025, 0.019, t, text ? (i % 2 ? 0.45 : -0.45) : -0.35);
      }
      glitch(s - 0.14, 0.2, 0.032);
    },
    done: () => {
      glitch(0, 0.26, 0.03);
      note(110, 0.45, 0.05, 0.05, 48);
      padTo(0.0001, 1.4, true);
    },
    stop: () => padTo(0.0001, 0.4, true),
  };
  window.introSound = (stage, secs = 0, text) => {
    I.stage = stage === 'done' || stage === 'stop' ? '' : stage;
    I.end = performance.now() + secs * 1000;
    if (!on) return;
    if (stage === 'load' && !ctx) {
      audio();
      if (ctx && ctx.state !== 'running') hint();
    }
    if (live()) PLAY[stage](secs, text);
  };
  /* a small line that shows only when the browser is holding the sound back */
  function hint() {
    const box = document.getElementById('gintro');
    if (!box) return;
    const s = document.createElement('small');
    s.id = 'gtap';
    s.innerHTML =
      '<style>#gintro #gtap{display:flex;align-items:center;gap:10px;width:max-content;max-width:100%;margin:24px auto 0;padding:12px 22px;border-radius:99px;background:#0059ff;color:#fffffc;opacity:1;font:500 16px Outfit,sans-serif;letter-spacing:.01em;position:relative}#gtap svg{width:20px;height:20px;flex:none}#gtap::after{content:"";position:absolute;inset:0;border-radius:99px;border:2px solid #0059ff;animation:gtap 1.6s ease-out infinite}@keyframes gtap{from{transform:scale(1);opacity:.9}to{transform:scale(1.14,1.5);opacity:0}}@media(prefers-reduced-motion:reduce){#gtap::after{animation:none}}</style><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><span></span>';
    s.lastChild.textContent = matchMedia('(pointer:coarse)').matches
      ? 'Tap anywhere for sound'
      : 'Click anywhere for sound';
    box.append(s);
    let woke = false;
    const wake = () => {
      if (!I.stage) {
        off();
        return;
      }
      ctx
        .resume()
        .then(() => {
          if (woke || !live() || !I.stage) return;
          woke = true;
          off();
          unlocked = true;
          /* joining late: ease the sound in instead of starting at full level */
          const join = out().gain;
          join.setValueAtTime(0, ctx.currentTime);
          join.linearRampToValueAtTime(1, ctx.currentTime + 0.3);
          const left = (I.end - performance.now()) / 1000;
          if (I.stage === 'grow') {
            if (left > 0.4) PLAY.grow(left);
          } else if (I.stage === 'load') PLAY.load();
        })
        .catch(() => {});
    };
    const evs = ['pointerdown', 'pointerup', 'keydown'],
      off = () => {
        evs.forEach((e) => removeEventListener(e, wake, true));
        s.style.visibility = 'hidden'; /* keep its place, so the quote does not jump */
        setTimeout(() => s.remove(), 9000);
      };
    evs.forEach((e) => addEventListener(e, wake, true));
    /* it may start by itself a moment later if the browser allows it */
    ctx.addEventListener('statechange', () => {
      if (live() && I.stage && s.isConnected) wake();
    });
  }
  /* quiet when muted or when the tab is in the background */
  const hush = () => {
    if (I.bus) I.bus.gain.setTargetAtTime(on && !document.hidden ? 1 : 0, ctx.currentTime, 0.05);
  };
  document.addEventListener('visibilitychange', hush);
  const HIT = 'button,a,[role=button],.cc,.prow,.post,.card,summary';
  addEventListener(
    'pointerdown',
    (e) => {
      unlocked = true;
      if (e.button) return;
      const t = e.target.closest && e.target.closest(HIT);
      if (!t) return;
      const th = t.closest('[data-t]');
      if (th) {
        th.dataset.t === 'dark' ? S.dark() : th.dataset.t === 'light' ? S.light() : S.pop();
        return;
      }
      if (t.id === 'sndbtn') return;
      t.matches('.yes') || t.matches('.btns a:first-child') ? S.primary() : S.pop();
    },
    true,
  );
  let lastHover = null,
    lastT = 0;
  addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest && e.target.closest(HIT);
    if (!t || t === lastHover || t.contains(e.relatedTarget)) return;
    lastHover = t;
    const n = Date.now();
    if (n - lastT < 70) return;
    lastT = n;
    S.tick();
  });
  let played = 0;
  window.pageSound = () => {
    played = Date.now();
    whoosh();
    /* smooth sine tones only: a low swell, then a quiet two-note shimmer as the new page appears */
    tone({ f: 110, to: 55, dur: 0.9, vol: 0.12 });
    tone({ f: 880, dur: 0.5, vol: 0.025, delay: 0.55 });
    tone({ f: 1320, dur: 0.6, vol: 0.015, delay: 0.62 });
  };
  addEventListener('hashchange', () => {
    if (Date.now() - played > 1500) whoosh();
  });
  new MutationObserver((ms) =>
    ms.forEach((m) =>
      m.addedNodes.forEach((n) => {
        if (n.nodeType === 1 && n.classList.contains('ov')) S.open();
      }),
    ),
  ).observe(document.body, { childList: true });
  const co = document.getElementById('chatov');
  if (co)
    new MutationObserver(() => {
      if (co.classList.contains('open')) S.open();
    }).observe(co, { attributes: true, attributeFilter: ['class'] });
  const bang = document.getElementById('bang');
  if (bang)
    new MutationObserver(() => {
      if (bang.style.opacity === '1') S.notice();
    }).observe(bang, { attributes: true, attributeFilter: ['style'] });
  if (typeof typeInto === 'function') {
    const orig = typeInto;
    typeInto = function (el, text) {
      orig(el, text);
      if (!on || !unlocked || el.id !== 'say') return;
      const n = Math.min(14, Math.ceil(String(text).length / 3));
      for (let i = 0; i < n; i++) setTimeout(typeBlip, 90 + i * 85);
    };
  }
  const th = document.querySelector('aside .themes');
  if (th) {
    const b = document.createElement('button');
    b.id = 'sndbtn';
    b.type = 'button';
    th.append(b);
    const paint = () => {
      b.innerHTML = '<i data-lucide="' + (on ? 'volume-2' : 'volume-x') + '"></i>';
      b.setAttribute('aria-label', on ? 'Mute sounds' : 'Turn sounds on');
      b.setAttribute('aria-pressed', String(on));
      window.lucide && lucide.createIcons();
    };
    paint();
    b.onclick = () => {
      on = !on;
      try {
        localStorage.setItem('sound', on ? 'on' : 'off');
      } catch (e) {}
      paint();
      hush();
      if (on) {
        unlocked = true;
        S.pop();
      }
    };
  }
})();
