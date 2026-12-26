/* Visitor pass: people who come back get a pass with their name on it.
   Saved only in the visitor's own browser. Ask "pass" in the Ask panel to open it any time. */
(function () {
  const KEY = 'floydPass',
    GAP = 30 * 60 * 1000,
    SHOW_AT = 3;
  const BLUE = '#0059ff',
    WHITE = '#fffffc',
    INKS = { 'Orbital blue': BLUE, 'Stellar white': WHITE, 'Ice blue': '#8fb8ff' };
  const ROLES = ['Student', 'Developer', 'Researcher', 'Recruiter', 'Friend', 'Just curious'];
  const rand = () => (Math.random() * 1e9) | 0;
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) {}
  };
  /* 1. count visits: coming back after 30 minutes counts, refreshing does not */
  const now = Date.now();
  if (!d.first)
    d = {
      first: now,
      last: now,
      visits: 1,
      name: '',
      role: '',
      ink: BLUE,
      seed: rand(),
      id: rand().toString(36).toUpperCase().padStart(6, '0').slice(-6),
    };
  else {
    if (now - d.last > GAP) d.visits++;
    d.last = now;
  }
  save();

  /* 2. draw the pass on a canvas, so the preview is exactly the image people keep */
  const cv = document.createElement('canvas');
  cv.width = 720;
  cv.height = 1040;
  const g = cv.getContext('2d');
  const rng = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  function sky() {
    const R = rng(d.seed),
      X = 40,
      Y = 110,
      S = 640;
    g.save();
    g.beginPath();
    g.roundRect(X, Y, S, 580, 24);
    g.clip();
    g.fillStyle = '#000';
    g.fillRect(X, Y, S, 580);
    for (let i = 0; i < 150; i++) {
      g.globalAlpha = 0.2 + R() * 0.8;
      g.fillStyle = WHITE;
      g.fillRect(X + R() * S, Y + R() * 580, 2, 2);
    }
    g.globalAlpha = 1;
    /* halftone planet: brighter places get bigger dots */
    const cx = X + 200 + R() * 240,
      cy = Y + 220 + R() * 150,
      r = 170 + R() * 70,
      a = R() * 6.283,
      lx = Math.cos(a) * 0.75,
      ly = Math.sin(a) * 0.75,
      lz = 0.55,
      w = [0, 1, 2].map(() => [3 + R() * 5, 3 + R() * 5, R() * 6]);
    g.fillStyle = d.ink;
    for (let y = -r; y <= r; y += 10)
      for (let x = -r; x <= r; x += 10) {
        const nx = x / r,
          ny = y / r,
          q = nx * nx + ny * ny;
        if (q > 1) continue;
        const land =
            w.reduce((s, [p, o, f]) => s + Math.sin(nx * p + f) * Math.cos(ny * o - f), 0) > 0.25
              ? 1
              : 0.55,
          v = Math.max(0.05, (nx * lx + ny * ly + Math.sqrt(1 - q) * lz) * land);
        g.beginPath();
        g.arc(cx + x, cy + y, Math.min(6, 6.2 * Math.sqrt(v)), 0, 6.283);
        g.fill();
      }
    /* orbit and satellite */
    const tilt = -0.5 + R(),
      t = R() * 6.283,
      ex = r * 1.45,
      ey = r * 0.45;
    g.strokeStyle = WHITE;
    g.globalAlpha = 0.45;
    g.lineWidth = 2;
    g.setLineDash([3, 9]);
    g.beginPath();
    g.ellipse(cx, cy, ex, ey, tilt, 0, 6.283);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
    g.translate(
      cx + ex * Math.cos(t) * Math.cos(tilt) - ey * Math.sin(t) * Math.sin(tilt),
      cy + ex * Math.cos(t) * Math.sin(tilt) + ey * Math.sin(t) * Math.cos(tilt),
    );
    g.rotate(tilt);
    g.fillStyle = WHITE;
    g.fillRect(-8, -8, 16, 16);
    g.fillStyle = d.ink;
    g.fillRect(-36, -6, 24, 12);
    g.fillRect(12, -6, 24, 12);
    g.restore();
  }
  function draw() {
    const txt = (s, x, y, size, color, weight, align, max) => {
      g.font = (weight || 400) + ' ' + size + 'px Outfit,system-ui,sans-serif';
      g.fillStyle = color;
      g.textAlign = align || 'left';
      g.fillText(s, x, y, max);
    };
    g.clearRect(0, 0, 720, 1040);
    g.fillStyle = '#0d0e12';
    g.strokeStyle = '#2a2a2f';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(1, 1, 718, 1038, 36);
    g.fill();
    g.stroke();
    txt('Visitor pass', 40, 70, 28, WHITE, 500);
    txt('Visit ' + d.visits, 680, 70, 28, WHITE, 500, 'right');
    sky();
    txt(d.name || 'Your name', 40, 765, 52, d.name ? WHITE : '#6a6a74', 600, 'left', 640);
    txt(
      d.role ? 'Here as: ' + d.role : 'Orbiting Floyd Manalo\u2019s portfolio',
      40,
      808,
      26,
      '#a4adc4',
    );
    g.fillStyle = d.ink;
    for (let x = 30; x < 700; x += 18) {
      g.beginPath();
      g.arc(x, 850, 4, 0, 6.283);
      g.fill();
    }
    [
      [
        'First visit',
        new Date(d.first).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ],
      ['Visits', String(d.visits)],
      ['Pass ID', 'FM-' + d.id],
    ].forEach(([k, v], i) => {
      txt(k, 40, 908 + i * 44, 25, '#a4adc4');
      txt(v, 230, 908 + i * 44, 25, WHITE, 500);
    });
  }

  /* 3. the popup */
  const el = (t, p, x) => {
    const e = document.createElement(t);
    Object.assign(e, p);
    if (x) e.append(...x);
    return e;
  };
  const style = el('style', {
    textContent: `#vpass{position:fixed;inset:0;z-index:9;display:flex;overflow:auto;padding:20px;background:#000c;font-family:Outfit,system-ui,sans-serif;color:#fffffc;animation:vin .35s both}
@keyframes vin{from{opacity:0}}
#vpass>div{position:relative;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:24px;margin:auto}
#vpass canvas{width:min(340px,100%,48vh);min-width:240px;height:auto;filter:drop-shadow(0 0 30px #0059ff44)}
#vpass section{width:min(340px,100%);max-width:none;margin:0;padding:26px;border:1px solid #2a2a2f;border-radius:24px;background:#0d0e12;box-shadow:none;scroll-margin:0}
#vpass h2{font-size:30px;font-weight:500;line-height:1.15;margin:0 0 10px;color:#fffffc}
#vpass p{font-size:15px;line-height:1.55;color:#a4adc4;margin:0}
#vpass h3{font-size:13px;font-weight:500;color:#a4adc4;margin:18px 0 8px}
#vpass input{width:100%;font:inherit;font-size:16px;color:#fffffc;background:#17171a;border:1px solid #2c2c31;border-radius:12px;padding:11px 13px}
#vpass input:focus{outline:2px solid #0059ff}
#vpass .opts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#vpass button{font-size:13.5px;color:#fffffc;background:#17171a;border:1px solid #2c2c31}
#vpass button[aria-pressed=true]{border-color:#0059ff;box-shadow:0 0 14px #0059ff77}
#vpass .ink{width:30px;height:30px;padding:0;border:4px solid #0d0e12;outline:1px solid #2c2c31}
#vpass .ink[aria-pressed=true]{outline:2px solid #0059ff}
#vpass .keep{padding:11px 20px;background:#fffffc;color:#000;border-color:#fffffc;font-weight:500}
#vpass .x{position:absolute;top:8px;right:10px;border:0;background:none;font-size:22px;padding:2px 8px}`,
  });
  document.head.append(style);

  async function keep() {
    const name = 'floyd-visitor-pass.png',
      blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    try {
      const dl = window.claude && (await window.claude.use('downloads'));
      if (dl) {
        await dl.save({ filename: name, data: blob });
        return;
      }
    } catch (e) {
      return;
    }
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function share() {
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    try {
      await navigator.share({
        files: [new File([blob], 'floyd-visitor-pass.png', { type: 'image/png' })],
        title: 'My visitor pass',
      });
    } catch (e) {
      if (e.name !== 'AbortError') keep();
    }
  }

  function show() {
    if (document.getElementById('vpass')) return;
    const pick = (list, isOn, set, make) => {
      const btns = list.map((v) => {
        const b = make(v);
        b.type = 'button';
        b.onclick = () => {
          set(v);
          mark();
          save();
          draw();
        };
        return b;
      });
      const mark = () => btns.forEach((b, i) => b.setAttribute('aria-pressed', isOn(list[i])));
      mark();
      return el('div', { className: 'opts' }, btns);
    };
    const name = el('input', {
      value: d.name,
      placeholder: 'Your name',
      maxLength: 22,
      ariaLabel: 'Name on the pass',
    });
    name.oninput = () => {
      d.name = name.value.trim();
      save();
      draw();
    };
    const roles = pick(
      ROLES,
      (v) => d.role === v,
      (v) => (d.role = d.role === v ? '' : v),
      (v) => el('button', { textContent: v }),
    );
    const inks = pick(
      Object.keys(INKS),
      (v) => d.ink === INKS[v],
      (v) => (d.ink = INKS[v]),
      (v) => {
        const b = el('button', { className: 'ink', title: v, ariaLabel: v });
        b.style.background = INKS[v];
        return b;
      },
    );
    inks.append(
      el('button', {
        type: 'button',
        textContent: '\u21bb New sky',
        onclick: () => {
          d.seed = rand();
          save();
          draw();
        },
      }),
    );
    const act = el('div', { className: 'opts' }, [
      el('button', {
        type: 'button',
        className: 'keep',
        textContent: 'Keep my pass',
        onclick: keep,
      }),
    ]);
    act.style.marginTop = '22px';
    if (
      navigator.canShare &&
      navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })
    )
      act.append(el('button', { type: 'button', textContent: 'Share', onclick: share }));
    const x = el('button', {
      type: 'button',
      className: 'x',
      textContent: '\u00d7',
      ariaLabel: 'Close',
    });
    const panel = el('section', {}, [
      x,
      el('h2', { textContent: d.visits > 1 ? 'Good to see you again.' : 'Here is your pass.' }),
      el('p', {
        textContent:
          d.visits > 1
            ? 'This is visit number ' + d.visits + ', so here is a pass with your name on it.'
            : 'Put your name on it and take it with you.',
      }),
      el('h3', { textContent: 'Name on the pass' }),
      name,
      el('h3', { textContent: 'Here as' }),
      roles,
      el('h3', { textContent: 'Ink and sky' }),
      inks,
      act,
    ]);
    panel.style.position = 'relative';
    const box = el('div', { id: 'vpass' }, [el('div', {}, [cv, panel])]);
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Visitor pass');
    const esc = (e) => {
        if (e.key === 'Escape') close();
      },
      close = () => {
        box.remove();
        removeEventListener('keydown', esc);
      };
    x.onclick = close;
    box.onclick = (e) => {
      if (e.target === box || e.target === box.firstChild) close();
    };
    addEventListener('keydown', esc);
    document.body.append(box);
    draw();
    document.fonts.ready.then(draw);
    x.focus({ preventScroll: true });
  }
  window.showPass = show;

  /* 4. on the third visit, open it once, after the intro and tour question are out of the way */
  if (d.visits >= SHOW_AT && !d.shown) {
    const wait = setInterval(() => {
      if (
        document.body.classList.contains('gwait') ||
        document.getElementById('ask') ||
        document.getElementById('guide')
      )
        return;
      clearInterval(wait);
      d.shown = true;
      save();
      show();
    }, 1500);
  }
})();
